// Events: the streams in connect/events/, plus the three the harness raises itself
// (starting up, a TTL running out, and the discovery schedule).
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import type { Harness } from "./agents.ts";
import * as graph from "./graph.ts";
import { type Event, react } from "./swarm.ts";

// A stream is pulled by the harness. `paths` is its filter: the files or resources an event touched.
export type Stream = { every: number; poll(h: Harness): Promise<(Event & { paths?: string[] })[]> };

export async function run(h: Harness, discoverEvery: number) {
  h.db.exec("create table if not exists discoveries (at integer not null)");
  const dir = join(h.root, "connect/events");
  for (const file of (await readdir(dir)).filter((f) => f.endsWith(".ts"))) {
    const stream = (await import(join(dir, file))).default as Stream;
    let busy = false;
    setInterval(async () => {
      if (busy) return;
      busy = true;
      try {
        for (const { paths, ...event } of await stream.poll(h)) {
          const marked = graph.invalidate(h.db, paths ?? [], event.what);
          console.log(`event   : ${event.what} (${marked.length} claims marked by the filter)`);
          handle(event);
        }
      } catch (e) {
        console.error(`defcon: the event stream ${file} failed:`, e);
      } finally {
        busy = false;
      }
    }, stream.every * 1000);
  }

  // Claims that were unchecked when the swarm last finished. Only new ones start it again,
  // so a claim that cannot be checked does not wake the leader every minute.
  let known = new Set<string>();
  let working = 0; // events the swarm has not finished with
  const handle = (event: Event) => {
    if (event.discover) h.db.run("insert into discoveries (at) values (?)", [Math.floor(Date.now() / 1000)]);
    working++;
    return react(h, event).finally(() => working--).then(() => {
      // Discovery counts only once the swarm has added a claim of its own.
      if (h.db.query("select 1 from claims where origin = 'swarm' and base = 0 and id != ?").get(graph.TOP)) graph.discovered(h.db);
      known = new Set(graph.unchecked(h.db));
      console.log(`top     : Our systems are secure - ${JSON.stringify(graph.summary(h.db))}`);
    });
  };

  const fresh = !h.db.query("select 1 from discoveries").get();
  console.log(`event   : ${fresh ? "first start" : "defcon started"}`);
  handle({ what: fresh ? "first start" : "defcon started", discover: fresh });

  setInterval(() => {
    // While the swarm is at work, claims go unchecked and back as part of that work. That is not news.
    if (working) return;
    const last = h.db.query<{ at: number | null }, []>("select max(at) at from discoveries").get()!.at ?? 0;
    if (Date.now() / 1000 - last > discoverEvery) return handle({ what: "scheduled discovery", discover: true });
    const stale = graph.unchecked(h.db).filter((id) => !known.has(id));
    if (stale.length) {
      stale.forEach((id) => known.add(id));
      handle({ what: `${stale.length} claims passed their TTL` });
    }
  }, 60_000);
}
