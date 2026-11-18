// How defcon decides that it needs more machines. The graph carries a claim about defcon itself:
// "every claim is re-checked within its TTL". The harness checks that claim, not the swarm.
import type { Adapter } from "../infra/sandbox.ts";
import { selfTest } from "../infra/sandbox.ts";
import { submit } from "./actions.ts";
import type { Harness } from "./agents.ts";
import * as graph from "./graph.ts";

const CLAIM = graph.identity("defcon", "re-checks every claim within its TTL");
const STARVED = 60_000; // a worker has waited this long for a sandbox
const QUIET = 10 * 60_000; // no worker has waited for this long

export function init(h: Harness, more: Adapter[]) {
  // A base claim, so the swarm never tries to check it. Only this file sets its state.
  graph.addClaim(h.db, { subject: "defcon", kind: "re-checks every claim within its TTL", statement: "Every claim is re-checked within its TTL", parent: graph.TOP, risk: "medium", base: true });
  const extra: Adapter[] = [];

  h.executors.set("extend_capacity", async () => {
    const next = more[extra.length];
    if (!next) throw new Error("every adapter under sandbox.extend is already in use");
    await selfTest(next); // an adapter is tested before it is used
    extra.push(next);
    h.adapters.push(next);
    return `workers can now start through adapter ${extra.length} of ${more.length}`;
  });

  setInterval(async () => {
    const now = Math.floor(Date.now() / 1000);
    const waited = h.starved.since ? Date.now() - h.starved.since : 0;
    const late = h.db
      .query<{ n: number }, [number]>("select count(*) n from claims where risk = 'high' and base = 0 and state = 'true' and ttl is not null and checked_at + ttl < ?")
      .get(now)!.n;
    // A rate limit or a spent budget does not count: more machines would not help. Only a full machine does.
    if (late && waited > STARVED) {
      const was = graph.state(h.db, CLAIM);
      graph.settle(h.db, CLAIM, { model: "harness", counterexample: `${late} high-risk claims are past their TTL and ${h.starved.ids.size} workers have waited ${Math.round(waited / 1000)}s for a sandbox` });
      const asked = h.db.query("select 1 from actions where action = 'extend_capacity' and status in ('pending', 'running')").get();
      if (was !== "false" && !asked && extra.length < more.length) await submit(h, "harness", "extend_capacity", "extend_capacity", {}).catch((e) => console.error("defcon:", e.message));
      return;
    }
    graph.settle(h.db, CLAIM, { model: "harness", proof: "no high-risk claim is waiting on a full machine" });
    // When the queue stays short, the extra adapters stop being used. Workers already there finish.
    if (extra.length && !h.starved.since && Date.now() - h.starved.last > QUIET) {
      h.adapters = h.adapters.filter((a) => !extra.includes(a));
      extra.length = 0;
    }
  }, 30_000);
}
