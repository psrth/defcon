// The local dashboard, and the small API behind it. People read the graph here, approve or deny
// waiting actions, accept a false claim, correct the swarm, and add a claim. It listens on localhost only.
import { join } from "node:path";
import { decide } from "./actions.ts";
import type { Harness } from "./agents.ts";
import * as graph from "./graph.ts";
import * as queue from "./queue.ts";

export function serve(h: Harness, port: number) {
  const json = (body: unknown, status = 200) => Response.json(body, { status });
  return Bun.serve({
    hostname: "127.0.0.1",
    port,
    async fetch(req) {
      const url = new URL(req.url);
      // Only this machine may talk to the dashboard, and a web page open in a browser may not.
      const local = ["127.0.0.1", "localhost"].includes(url.hostname) && (!req.headers.get("origin") || req.headers.get("origin") === url.origin);
      if (!local) return json({ error: "the dashboard only answers this machine" }, 403);
      if (req.method === "GET" && url.pathname === "/") return new Response(Bun.file(join(import.meta.dir, "dashboard.html")));
      if (req.method === "GET" && url.pathname === "/api/state") {
        const now = Math.floor(Date.now() / 1000);
        const claims = h.db.query<any, []>("select id, statement, risk, origin, base, reason, accepted_by, accepted_until from claims").all();
        return json({
          top: graph.TOP,
          summary: graph.summary(h.db, graph.TOP, now),
          claims: claims.map((c) => ({ ...c, state: graph.state(h.db, c.id, now), assessment: h.db.query<any,[string]>("select tier, preconditions from assessments where claim = ?").get(c.id) ?? null })),
          links: h.db.query("select parent, child, control from links").all(),
          actions: h.db.query("select * from actions order by id desc limit 200").all(),
          jobs: queue.counts(h.db),
          corrections: h.db.query("select * from corrections order by at desc").all(),
        });
      }
      if (req.method !== "POST" || !req.headers.get("content-type")?.startsWith("application/json")) return json({ error: "not found" }, 404);
      try {
        const b = (await req.json()) as Record<string, any>;
        const by = String(b.by ?? "").trim();
        if (!by) throw new Error("say who you are: `by` is required");
        const decision = /^\/api\/actions\/(\d+)$/.exec(url.pathname);
        if (decision) return json({ result: await decide(h, Number(decision[1]), by, b.approve === true) });
        if (url.pathname === "/api/claims") {
          return json({ id: graph.addClaim(h.db, { parent: b.parent ?? graph.TOP, subject: b.subject, kind: b.kind, statement: b.statement, risk: b.risk, origin: "person" }) });
        }
        if (url.pathname === "/api/accept") {
          graph.accept(h.db, b.claim, by, Math.floor(new Date(b.until).getTime() / 1000));
          return json({ ok: true });
        }
        if (url.pathname === "/api/correct") {
          h.db.run("insert into corrections (claim, by, at, text) values (?, ?, ?, ?)", [b.claim, by, Math.floor(Date.now() / 1000), String(b.text)]);
          return json({ ok: true });
        }
        return json({ error: "not found" }, 404);
      } catch (e) {
        return json({ error: (e as Error).message }, 400);
      }
    },
  });
}
