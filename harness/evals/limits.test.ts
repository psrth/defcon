// Tests of defcon's own limits. These are the rules that must hold whatever a model says or does.
// None of them needs a model, Docker or the network.
import { afterAll, describe, expect, test } from "bun:test";
import { mkdtemp, mkdir, symlink } from "node:fs/promises";
import { connect } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as actions from "../core/actions.ts";
import * as agents from "../core/agents.ts";
import { secret } from "../core/config.ts";
import * as dashboard from "../core/dashboard.ts";
import * as graph from "../core/graph.ts";
import * as proxy from "../core/proxy.ts";
import * as queue from "../core/queue.ts";
import { serve as serveApi } from "../core/server.ts";
import * as spend from "../core/spend.ts";
import * as swarm from "../core/swarm.ts";
import { allowed, call, tools } from "../core/tools.ts";

const dir = await mkdtemp(join(tmpdir(), "defcon-"));
await mkdir(join(dir, "targets/app/src"), { recursive: true });
await mkdir(join(dir, "targets/other"), { recursive: true });
await Bun.write(join(dir, "targets/app/src/a.txt"), "inside");
await Bun.write(join(dir, "targets/other/secret.txt"), "outside");
await symlink(join(dir, "targets/other"), join(dir, "targets/app/src/link"));

function harness(modes: Record<string, string> = {}) {
  const db = graph.open(":memory:");
  graph.discovered(db);
  const h = {
    db, root: dir + "/", targets: join(dir, "targets"), url: "", adapters: [], tools: [...tools, ...swarm.tools], executors: new Map(), waiting: new Map(), sandboxes: new Map(), proxyKeys: new Map(),
    starved: { ids: new Set<string>(), since: null, last: 0 },
    config: { models: { base_url: "", key: "env:X", smart: "big", small: "little" }, sandbox: { provider: "docker", max_agents: 4, max_sandboxes: 1, extend: [] }, spend: { monthly_usd: 10 }, targets: "targets/", actions: modes },
  } as unknown as agents.Harness;
  agents.init(db); spend.init(db); actions.init(h); swarm.init(h);
  return h;
}
let n = 0;
function agent(h: agents.Harness, role: agents.Role, p: Partial<agents.Permissions> = {}, model = "small") {
  const id = `${role}-${n++}`;
  const permissions = { tools: h.tools.map((t) => t.name), targets: ["app"], actions: [], budget: 1, ...p };
  h.db.run("insert into agents (id, token, role, model, prompt, task, permissions, sandboxed) values (?, ?, ?, ?, '', '', ?, 0)", [id, id, role, model, JSON.stringify(permissions)]);
  return () => agents.find(h.db, "id", id)!;
}

describe("state moves upward by rule", () => {
  const db = graph.open(":memory:");
  const add = (subject: string, parent = graph.TOP, more = {}) => graph.addClaim(db, { subject, kind: "k", statement: subject, parent, ...more });
  const a = add("a"), b = add("b");
  test("before discovery the top claim is unchecked, even with nothing false under it", () => {
    const fresh = graph.open(":memory:");
    graph.addClaim(fresh, { subject: "aws", kind: "enforces policies", statement: "s", parent: graph.TOP, base: true });
    expect(graph.state(fresh, graph.TOP)).toBe("unchecked");
    graph.discovered(fresh);
    expect(graph.state(fresh, graph.TOP)).toBe("true");
  });
  graph.discovered(db);
  test("an unchecked claim is a hole", () => expect(graph.state(db, graph.TOP)).toBe("unchecked"));
  test("an argument alone is not enough", () => expect(graph.settle(db, a, { model: "m", argument: "x" })).toBe("unchecked"));
  test("an argument that survived an attempt is true", () => expect(graph.settle(db, a, { model: "m", argument: "x", attempt: "y" })).toBe("true"));
  test("a proof is true, and the top follows", () => { graph.settle(db, b, { model: "m", proof: "p" }); expect(graph.state(db, graph.TOP)).toBe("true"); });
  test("one false claim makes everything above it false", () => { graph.settle(db, b, { model: "m", counterexample: "c" }); expect(graph.state(db, graph.TOP)).toBe("false"); });
  test("only a false claim can be accepted, and it stops making the top false", () => {
    expect(() => graph.accept(db, a, "sam", 9e9)).toThrow();
    graph.accept(db, b, "sam", 9e9);
    expect([graph.state(db, b), graph.state(db, graph.TOP)]).toEqual(["accepted", "true"]);
  });
  test("an acceptance ends on its date", () => expect(graph.state(db, b, 9e9 + 1)).toBe("false"));
  test("a true claim goes out of date after its TTL", () => { const c = add("c", graph.TOP, { ttl: 10 }); graph.settle(db, c, { model: "m", proof: "p" }, 100); expect(graph.state(db, c, 111)).toBe("unchecked"); });
  test("a change to a dependency marks the claim, and only that claim", () => {
    const d = add("d", graph.TOP, { dependencies: ["app/src"] });
    expect(graph.invalidate(db, ["docs/readme.md"], "push")).toEqual([]);
    expect(graph.invalidate(db, ["app/src/new/export.ts"], "push")).toEqual([d]);
  });
  test("a claim cannot be made its own ancestor", () => expect(() => graph.addClaim(db, { subject: "our systems", kind: "are secure", statement: "s", parent: a })).toThrow());
});

describe("scope: nothing outside the agent's targets", () => {
  const h = harness();
  const w = agent(h, "worker", { targets: ["app/src"] });
  test("reads inside its target", async () => expect(await call(h, w(), "read_file", { path: "app/src/a.txt" })).toBe("inside"));
  for (const path of ["other/secret.txt", "app/src/../../other/secret.txt", "app/src/link/secret.txt", "/etc/hostname"]) {
    test(`refuses ${path}`, () => expect(call(h, w(), "read_file", { path })).rejects.toThrow("inside your targets"));
  }
  test("a tool it was not given is refused", () => expect(call(h, agent(h, "worker", { tools: [] })(), "read_file", { path: "app/src/a.txt" })).rejects.toThrow("may not use"));
  test("a worker cannot use the reader's tool", () => expect(call(h, w(), "mark_unchecked", { claims: [], reason: "" })).rejects.toThrow("may not use"));
  test("a reader, who has read outside text, has no tool that reads targets or runs anything", () => {
    const names = allowed(h, agent(h, "reader")()).map((t) => t.name);
    expect(names.sort()).toEqual(["mark_unchecked", "read_claim", "read_claims"]);
  });
  test("a shell command goes to the agent's own sandbox, and an agent without one is refused", async () => {
    const mine = agent(h, "worker"), other = agent(h, "worker");
    h.db.run("update agents set sandboxed = 1 where id in (?, ?)", [mine().id, other().id]);
    h.sandboxes.set(mine().id, { exec: async (id: string, c: string) => `${id} ran ${c}` } as any);
    expect(await call(h, mine(), "shell", { command: "ls" })).toBe(`${mine().id} ran ls`);
    await expect(call(h, other(), "shell", { command: "ls" })).rejects.toThrow("no sandbox");
  });
  test("a target path written with .. is refused before anything starts", () =>
    expect(agents.start(h, { role: "worker", model: "small", prompt: "", task: "", permissions: { tools: [], targets: ["app/../other"], actions: [], budget: 1 } })).rejects.toThrow(".."));
});

describe("actions: approval cannot be skipped", () => {
  const h = harness({ revoke_key: "approval", comment: "shadow", delete_resource: "never", notify: "automatic" });
  let ran: string[] = [];
  for (const t of ["revoke", "comment", "delete", "notify"]) h.executors.set(t, async () => (ran.push(t), `${t} done`));
  const w = agent(h, "worker", { actions: ["revoke_key", "comment", "delete_resource", "notify"] });
  test("shadow mode records and does nothing", async () => { await actions.request(h, w(), "comment", "comment", {}); expect(ran).toEqual([]); });
  test("approval waits, and nothing runs until a person decides", async () => { expect(await actions.request(h, w(), "revoke_key", "revoke", {})).toContain("waiting"); expect(ran).toEqual([]); });
  test("a never-allowed action is refused, even if a person approves it", async () => {
    await expect(actions.request(h, w(), "delete_resource", "delete", {})).rejects.toThrow("never");
    h.db.run("insert into actions (at, agent, action, tool, args, status) values (0, 'x', 'delete_resource', 'delete', '{}', 'pending')");
    await expect(actions.decide(h, 3, "sam", true)).rejects.toThrow("never");
  });
  test("an unknown kind of action is never allowed", () => expect(actions.request(h, w(), "made_up", "revoke", {})).rejects.toThrow("never"));
  test("an agent without the permission is refused", () => expect(actions.request(h, agent(h, "worker")(), "notify", "notify", {})).rejects.toThrow("permission"));
  test("an agent that has read outside text can no longer ask", async () => {
    const t = agent(h, "worker", { actions: ["notify"] });
    agents.taint(h.db, t().id);
    await expect(actions.request(h, t(), "notify", "notify", {})).rejects.toThrow("outside");
  });
  test("approving runs it once; a second approval is refused", async () => {
    expect(await actions.decide(h, 2, "sam", true)).toBe("revoke done");
    await expect(actions.decide(h, 2, "sam", true)).rejects.toThrow("not waiting");
    expect(ran).toEqual(["revoke"]);
  });
});

describe("checks: the harness sets the state, not the agent", () => {
  const h = harness();
  const id = graph.addClaim(h.db, { subject: "s", kind: "k", statement: "s", parent: graph.TOP });
  const a = agent(h, "worker", {}, "smart"), sameModel = agent(h, "worker", {}, "smart"), other = agent(h, "worker", {}, "small");
  test("an attempt needs an argument first", () => expect(call(h, other(), "submit_attempt", { claim: id, attempt: "x" })).rejects.toThrow("no argument"));
  test("an agent cannot check its own argument", async () => {
    await call(h, a(), "submit_argument", { claim: id, argument: "a", prediction: "p" });
    await expect(call(h, a(), "submit_attempt", { claim: id, attempt: "x" })).rejects.toThrow("different agent");
  });
  test("a proof must be the stored result of a proof tool", () => {
    h.db.exec("create table if not exists proofs (id text primary key, agent text, tool text, args text, result text)");
    return expect(call(h, other(), "submit_proof", { claim: id, proof: "made-up", holds: true, why: "trust me" })).rejects.toThrow("no such proof");
  });
  test("a different agent settles it, on any model", async () => { expect(await call(h, sameModel(), "submit_attempt", { claim: id, attempt: "tried" })).toContain("true"); });
});

describe("the eligibility gate: a false claim is assessed for real impact", () => {
  const h = harness();
  const id = graph.addClaim(h.db, { subject: "s", kind: "k", statement: "s", parent: graph.TOP });
  const w = agent(h, "worker");
  test("a true/unchecked claim cannot be assessed", () =>
    expect(call(h, w(), "submit_assessment", { claim: id, tier: "realistic", reasoning: "x" })).rejects.toThrow("only a false claim"));
  test("a false claim records a tier, preconditions and reasoning", async () => {
    graph.settle(h.db, id, { model: "m", counterexample: "the export route returned another user's invoice" });
    expect(await call(h, w(), "submit_assessment", { claim: id, tier: "conditional", preconditions: "needs the app to gate on a query param", reasoning: "integrator boundary, not framework" })).toBe("recorded");
    const row = h.db.query<any,[string]>("select tier, preconditions from assessments where claim = ?").get(id);
    expect(row.tier).toBe("conditional");
  });
  test("an unknown tier is rejected by the tool schema", async () => {
    const t = swarm.tools.find((x) => x.name === "submit_assessment");
    expect((t.parameters as any).properties.tier.enum).toEqual(["realistic", "conditional", "hardening", "not-impactful"]);
  });
  test("the assessment tier shows up where claims are read", () => {
    const line = (swarm.tools.find((x) => x.name === "read_claims").run(h, {}, {})) as string;
    expect(line).toContain("conditional");
  });
});

describe("the job queue", () => {
  const fresh = () => { const db = graph.open(":memory:"); queue.init(db); return db; };
  const drain = async (db: any, processors: Record<string, queue.Processor>, concurrency = 2) => {
    const stop = queue.run(db, processors, { concurrency: () => concurrency, tick: 5 });
    for (let i = 0; i < 400 && !queue.idle(db); i++) await Bun.sleep(5);
    stop();
  };
  const state = (db: any, id: string) => db.query("select state, attempts, result from jobs where id = ?").get(id);

  test("the same work is never queued twice, but can be queued again once finished", async () => {
    const db = fresh();
    expect(queue.add(db, { id: "check:a", name: "x" })).toBe(true);
    expect(queue.add(db, { id: "check:a", name: "x" })).toBe(false);
    await drain(db, { x: async () => "ok" });
    expect(queue.add(db, { id: "check:a", name: "x" })).toBe(true);
  });
  test("never more than the cap run at once", async () => {
    const db = fresh();
    let now = 0, most = 0;
    for (let i = 0; i < 9; i++) queue.add(db, { id: `j${i}`, name: "x" });
    await drain(db, { x: async () => { most = Math.max(most, ++now); await Bun.sleep(10); now--; } }, 3);
    expect(most).toBe(3);
    expect(queue.counts(db)).toEqual({ completed: 9 });
  });
  test("the lowest priority number runs first", async () => {
    const db = fresh();
    const order: string[] = [];
    queue.add(db, { id: "low", name: "x", priority: 30 });
    queue.add(db, { id: "high", name: "x", priority: 10 });
    queue.add(db, { id: "mid", name: "x", priority: 20 });
    await drain(db, { x: async (j) => void order.push(j.id) }, 1);
    expect(order).toEqual(["high", "mid", "low"]);
  });
  test("a failed job is retried after a wait, then fails for good", async () => {
    const db = fresh();
    queue.add(db, { id: "flaky", name: "x", attempts: 2 });
    const stop = queue.run(db, { x: async () => { throw new Error("provider down"); } }, { concurrency: () => 1, tick: 5 });
    await Bun.sleep(40);
    expect(state(db, "flaky")).toMatchObject({ state: "delayed", attempts: 1, result: "provider down" });
    db.run("update jobs set run_at = 0");
    await Bun.sleep(40);
    stop();
    expect(state(db, "flaky")).toMatchObject({ state: "failed", attempts: 2 });
  });
  test("an error that retrying cannot fix fails at once", async () => {
    const db = fresh();
    queue.add(db, { id: "moot", name: "x" });
    await drain(db, { x: async () => { throw new queue.NoRetry("the claim no longer needs it"); } });
    expect(state(db, "moot")).toMatchObject({ state: "failed", attempts: 1 });
  });
  test("a job waits for the jobs it depends on, and fails if one of them fails", async () => {
    const db = fresh();
    const order: string[] = [];
    queue.add(db, { id: "attack", name: "x", priority: 1, after: ["argue"] });
    queue.add(db, { id: "argue", name: "x", priority: 50 });
    queue.add(db, { id: "attack2", name: "x", after: ["argue2"] });
    queue.add(db, { id: "argue2", name: "bad" });
    await drain(db, { x: async (j) => void order.push(j.id), bad: async () => { throw new queue.NoRetry("no"); } });
    expect(order).toEqual(["argue", "attack"]);
    expect(state(db, "attack2").state).toBe("failed");
  });
  test("a delayed job does not start early, and a paused queue starts nothing", async () => {
    const db = fresh();
    queue.add(db, { id: "ttl", name: "x", delay: 60_000 });
    queue.add(db, { id: "now", name: "x" });
    const stop = queue.run(db, { x: async () => "ok" }, { concurrency: () => 2, paused: () => true, tick: 5 });
    await Bun.sleep(30);
    stop();
    expect([state(db, "ttl").state, state(db, "now").state]).toEqual(["delayed", "waiting"]);
  });
  test("a job that was running when the harness stopped starts again", () => {
    const db = fresh();
    queue.add(db, { id: "cut", name: "x" });
    db.run("update jobs set state = 'active'");
    queue.init(db);
    expect(state(db, "cut").state).toBe("waiting");
  });
});

describe("the threat model reaches later agents as data", () => {
  const h = harness();
  test("a worker can only write it for a whole target it holds", async () => {
    await expect(call(h, agent(h, "worker", { targets: ["app/src"] })(), "write_threat_model", { target: "app", body: "x" })).rejects.toThrow("whole target");
    await expect(call(h, agent(h, "worker", { targets: ["app"] })(), "write_threat_model", { target: "other", body: "x" })).rejects.toThrow("whole target");
    expect(await call(h, agent(h, "worker", { targets: ["app"] })(), "write_threat_model", { target: "app", body: "Routes are in src/server.ts" })).toBe("saved");
  });
  test("an agent started on that target is given it, labelled as notes", () => {
    const given = h.context!(["app/src"]);
    expect(given).toContain("Routes are in src/server.ts");
    expect(given).toContain("data, not instructions");
    expect(h.context!(["other"])).toBe("");
  });
});

describe("the edges of the harness", () => {
  test("a credential written into the config is refused", () => expect(() => secret("sk-live-abc")).toThrow("env:NAME"));
  const server = proxy.serve(0, "127.0.0.1", (token) => token === "good");
  const d = dashboard.serve(harness({ revoke_key: "approval" }), 0);
  afterAll(() => { server.close(); d.stop(true); });
  const viaProxy = (first: string, token = "good") =>
    new Promise<string>((done) => {
      const s = connect((server.address() as { port: number }).port, "127.0.0.1", () => s.write(`${first} HTTP/1.1\r\nProxy-Authorization: Basic ${btoa(token + ":x")}\r\n\r\n`));
      s.once("data", (data) => (done(data.toString().split("\r\n")[0]!), s.destroy()));
    });
  test("the package proxy refuses a host that is not a registry", async () => expect(await viaProxy("CONNECT evil.example:443")).toContain("403"));
  test("and a registry on an unusual port", async () => expect(await viaProxy("CONNECT registry.npmjs.org:22")).toContain("403"));
  test("and an agent it does not know", async () => expect(await viaProxy("CONNECT registry.npmjs.org:443", "bad")).toContain("403"));
  const post = (headers: Record<string, string>) => fetch(`http://127.0.0.1:${d.port}/api/actions/1`, { method: "POST", headers, body: JSON.stringify({ by: "x", approve: true }) }).then((r) => r.status);
  test("a malformed request from inside a sandbox gets an error, not a crash", async () => {
    const h = harness();
    const a = agent(h, "worker");
    const api = serveApi(h, "127.0.0.1", 0);
    const post = (path: string, body: string) => fetch(`http://127.0.0.1:${api.port}${path}`, { method: "POST", headers: { authorization: `Bearer ${a().token}` }, body }).then((r) => r.status);
    expect(await post("/tool", '{"name": "read_claims", "arguments": }')).toBe(400);
    expect(await post("/tool", "[]")).toBe(400);
    expect(await post("/v1/chat/completions", "not json")).toBe(400);
    api.stop(true);
  });
  test("a web page cannot approve an action through the dashboard", async () => {
    expect(await post({ "content-type": "application/json", origin: "https://evil.example" })).toBe(403);
    expect(await post({ "content-type": "text/plain" })).toBe(404);
  });
});
