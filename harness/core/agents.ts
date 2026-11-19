// Agents: who exists, what each one may do, and how they are started and stopped.
import type { Database } from "bun:sqlite";
import { appendFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import type { Adapter } from "../infra/sandbox.ts";
import type { Config } from "./config.ts";
import { spentBy } from "./spend.ts";
import type { Tool } from "./tools.ts";

// "test" is not an agent with a model: it is a saved test, re-run as plain code in a sandbox.
export type Role = "leader" | "coordinator" | "worker" | "test";
export type Permissions = { tools: string[]; targets: string[]; actions: string[]; budget: number };
export type Agent = {
  id: string;
  token: string;
  parent: string | null;
  role: Role;
  model: "smart" | "small";
  prompt: string;
  task: string;
  permissions: Permissions;
  sandboxed: number;
  tainted: number;
  status: "running" | "done" | "failed";
};

export type Harness = {
  db: Database;
  config: Config;
  root: string; // the defcon repo
  targets: string; // the folder that is in scope
  url: string; // where agents on this machine reach the harness
  adapters: Adapter[]; // empty when there is no safe sandbox: workers then only read
  starved: { ids: Set<string>; since: number | null; last: number }; // workers waiting because every sandbox is busy
  tools: Tool[];
  context?: (targets: string[]) => string; // what earlier agents recorded about these targets, added to a new agent's prompt
  executors: Map<string, (args: any) => Promise<string>>; // what carries out an action once it is allowed
  waiting: Map<string, (report: string) => void>;
  free: number; // agents that may still start
  queue: (() => void)[];
};

const LIFETIME = 30 * 60_000;
let placing: Promise<unknown> = Promise.resolve();

export function init(db: Database) {
  db.exec(`create table if not exists agents (
    id text primary key,
    token text not null unique,
    parent text references agents(id),
    role text not null,
    model text not null,
    prompt text not null,
    task text not null,
    permissions text not null,
    sandboxed integer not null,
    tainted integer not null default 0,
    status text not null default 'running',
    report text
  )`);
  // Agents do not survive a restart of the harness.
  db.run("update agents set status = 'failed', report = 'failed: the harness restarted' where status = 'running'");
}

export function find(db: Database, by: "id" | "token", value: string): Agent | null {
  const a = db.query<any, [string]>(`select * from agents where ${by} = ?`).get(value);
  return a && { ...a, permissions: JSON.parse(a.permissions) };
}

export const taint = (db: Database, id: string) => db.run("update agents set tainted = 1 where id = ?", [id]);

// The harness records every model call and tool call itself. Agents do not report on themselves.
export async function trace(h: Harness, id: string, entry: object) {
  await mkdir(join(h.root, "data/traces"), { recursive: true });
  await appendFile(join(h.root, "data/traces", `${id}.jsonl`), JSON.stringify({ at: new Date().toISOString(), ...entry }) + "\n");
}

// What an agent has used: its own spend, plus what each child was given, or what it spent once it has finished.
function used(db: Database, id: string): number {
  const children = db.query<{ id: string; status: string; permissions: string }, [string]>("select id, status, permissions from agents where parent = ?").all(id);
  return spentBy(db, id) + children.reduce((sum, c) => sum + (c.status === "running" ? JSON.parse(c.permissions).budget : used(db, c.id)), 0);
}
export const remaining = (db: Database, a: Agent) => a.permissions.budget - used(db, a.id);

const within = (path: string, roots: string[]) => roots.some((r) => path === r || path.startsWith(r + "/"));

// Whoever starts an agent can only pass on a subset of its own permissions.
function narrow(db: Database, parent: Agent, want: Permissions) {
  const extra = (kind: "tools" | "actions") => want[kind].filter((x) => !parent.permissions[kind].includes(x));
  for (const kind of ["tools", "actions"] as const) if (extra(kind).length) throw new Error(`you cannot grant ${kind} you do not hold: ${extra(kind).join(", ")}`);
  const outside = want.targets.filter((t) => !within(t, parent.permissions.targets));
  if (outside.length) throw new Error(`you cannot grant targets you do not hold: ${outside.join(", ")}`);
  // A parent keeps a tenth of what it has left, so it can still read the reports of the agents it starts.
  const most = remaining(db, parent) * 0.9;
  if (!(want.budget > 0) || want.budget > most) throw new Error(`budget must be above 0 and at most $${most.toFixed(2)}: you must keep a tenth of what you have left for yourself`);
}

export const acquire = (h: Harness) => (h.free > 0 ? void h.free-- : new Promise<void>((go) => h.queue.push(go)));
export const release = (h: Harness) => (h.queue.length ? h.queue.shift()!() : void h.free++);

// Starts an agent and waits for its report.
export async function start(
  h: Harness,
  parent: Agent | null,
  want: { role: Role; model: "smart" | "small"; prompt: string; task: string; permissions: Permissions },
): Promise<{ id: string; report: string }> {
  want.permissions.targets = want.permissions.targets.map((t) => t.replace(/^\/*(targets\/)?|\/+$/g, ""));
  if (want.permissions.targets.some((t) => t.split("/").includes(".."))) throw new Error("a target cannot contain ..");
  if (parent) narrow(h.db, parent, want.permissions);
  const id = `${want.role}-${crypto.randomUUID().slice(0, 8)}`;
  const token = crypto.randomUUID().replaceAll("-", "") + crypto.randomUUID().replaceAll("-", "");
  const sandboxed = (want.role === "worker" || want.role === "test") && h.adapters.length > 0;
  if (want.role === "test" && !sandboxed) throw new Error("a saved test only runs in a sandbox");
  h.db.run("insert into agents (id, token, parent, role, model, prompt, task, permissions, sandboxed) values (?, ?, ?, ?, ?, ?, ?, ?, ?)", [
    id, token, parent?.id ?? null, want.role, want.model, want.prompt, want.task, JSON.stringify(want.permissions), sandboxed ? 1 : 0,
  ]);
  await trace(h, id, { kind: "start", parent: parent?.id ?? null, role: want.role, model: want.model, task: want.task, permissions: want.permissions });
  await acquire(h);
  let stop = () => {};
  let report: string;
  try {
    // An agent whose starter has gone has nobody to report to, so it does not run.
    if (parent && find(h.db, "id", parent.id)?.status !== "running") throw new Error("the agent that started this one has stopped");
    const done = new Promise<string>((resolve) => h.waiting.set(id, resolve));
    let alive: () => Promise<boolean>;
    if (sandboxed) {
      const job = { id, env: { TOKEN: token }, targets: want.permissions.targets.map((t) => ({ from: join(h.targets, t), to: `/targets/${t}` })) };
      // One worker is placed at a time, so two cannot take the same last free sandbox.
      const place = () => {
        const placed = placing.then(async () => {
          for (const a of h.adapters) if ((await a.capacity()) > 0) return a.start(job).then(() => a);
        });
        placing = placed.catch(() => {});
        return placed;
      };
      let found = await place();
      while (!found) {
        h.starved.ids.add(id);
        h.starved.since ??= Date.now();
        await Bun.sleep(2000);
        found = await place();
      }
      const adapter = found;
      if (h.starved.ids.delete(id) && !h.starved.ids.size) h.starved = { ids: h.starved.ids, since: null, last: Date.now() };
      alive = async () => (await adapter.status(id)) === "running";
      stop = () => void adapter.stop(id);
    } else {
      // A clean environment: an agent never sees the harness's own variables, where the model key lives.
      const proc = Bun.spawn(["bun", join(h.root, "harness/core/agent.ts")], { env: { PATH: process.env.PATH ?? "", HARNESS_URL: h.url, TOKEN: token }, stdout: "ignore", stderr: "ignore" });
      alive = async () => proc.exitCode === null;
      stop = () => proc.kill();
    }
    // Only a sandbox has a time limit. A leader or coordinator spends its time waiting for the agents under it.
    const watch = (async () => {
      for (const until = Date.now() + LIFETIME; !sandboxed || Date.now() < until; await Bun.sleep(1000)) if (!(await alive())) return "failed: the agent stopped without a report";
      return "failed: the agent ran out of time";
    })();
    report = await Promise.race([done, watch]);
  } catch (e) {
    report = `failed: ${(e as Error).message}`;
  } finally {
    h.waiting.delete(id);
    stop();
    release(h);
  }
  h.db.run("update agents set status = ?, report = ? where id = ?", [report.startsWith("failed:") ? "failed" : "done", report, id]);
  // Anything this agent started and left running is stopped with it.
  for (const child of h.db.query<{ id: string }, [string]>("select id from agents where parent = ? and status = 'running'").all(id)) {
    h.waiting.get(child.id)?.("failed: the agent that started this one has stopped");
  }
  await trace(h, id, { kind: "end", report });
  return { id, report };
}
