// Agents: who exists, what each one may do, and how they are started and stopped.
import type { Database } from "bun:sqlite";
import { appendFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import type { Adapter } from "../infra/sandbox.ts";
import type { Config } from "./config.ts";
import { spentBy } from "./spend.ts";
import type { Tool } from "./tools.ts";

// A reader reads one change and marks claims; it has no sandbox and can never act. A worker does one job in a sandbox.
// "test" is not an agent with a model: it is a saved test, re-run as plain code in a sandbox.
export type Role = "reader" | "worker" | "test";
export type Permissions = { tools: string[]; targets: string[]; actions: string[]; budget: number };
export type Agent = {
  id: string;
  token: string;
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
};

const LIFETIME = 30 * 60_000;
let placing: Promise<unknown> = Promise.resolve();

export function init(db: Database) {
  db.exec(`create table if not exists agents (
    id text primary key,
    token text not null unique,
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

export const remaining = (db: Database, a: Agent) => a.permissions.budget - spentBy(db, a.id);

// Starts an agent and waits for its report.
export async function start(
  h: Harness,
  want: { role: Role; model: "smart" | "small"; prompt: string; task: string; permissions: Permissions },
): Promise<{ id: string; report: string }> {
  want.permissions.targets = want.permissions.targets.map((t) => t.replace(/^\/*(targets\/)?|\/+$/g, ""));
  if (want.permissions.targets.some((t) => t.split("/").includes(".."))) throw new Error("a target cannot contain ..");
  const id = `${want.role}-${crypto.randomUUID().slice(0, 8)}`;
  const token = crypto.randomUUID().replaceAll("-", "") + crypto.randomUUID().replaceAll("-", "");
  const sandboxed = (want.role === "worker" || want.role === "test") && h.adapters.length > 0;
  if (want.role === "test" && !sandboxed) throw new Error("a saved test only runs in a sandbox");
  h.db.run("insert into agents (id, token, role, model, prompt, task, permissions, sandboxed) values (?, ?, ?, ?, ?, ?, ?, ?)", [
    id, token, want.role, want.model, want.prompt, want.task, JSON.stringify(want.permissions), sandboxed ? 1 : 0,
  ]);
  await trace(h, id, { kind: "start", role: want.role, model: want.model, task: want.task, permissions: want.permissions });
  let stop = () => {};
  let report: string;
  try {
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
    const watch = (async () => {
      for (const until = Date.now() + LIFETIME; Date.now() < until; await Bun.sleep(1000)) if (!(await alive())) return "failed: the agent stopped without a report";
      return "failed: the agent ran out of time";
    })();
    report = await Promise.race([done, watch]);
  } catch (e) {
    report = `failed: ${(e as Error).message}`;
  } finally {
    h.waiting.delete(id);
    stop();
  }
  h.db.run("update agents set status = ?, report = ? where id = ?", [report.startsWith("failed:") ? "failed" : "done", report, id]);
  await trace(h, id, { kind: "end", report });
  return { id, report };
}
