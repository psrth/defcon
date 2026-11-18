// Actions change something. Each kind is in one mode: shadow, approval, automatic or never.
import { type Agent, type Harness } from "./agents.ts";

export type ActionRow = { id: number; at: number; agent: string; action: string; tool: string; args: string; status: "shadow" | "pending" | "running" | "done" | "denied" | "failed"; decided_by: string | null; result: string | null };

export function init(h: Harness) {
  h.db.exec(`create table if not exists actions (
    id integer primary key,
    at integer not null,
    agent text not null,
    action text not null,
    tool text not null,
    args text not null,
    status text not null,
    decided_by text,
    decided_at integer,
    result text
  )`);
}

const now = () => Math.floor(Date.now() / 1000);

// An agent asks for an action. `tool` names the executor in h.executors that would carry it out.
export async function request(h: Harness, a: Agent, action: string, tool: string, args: unknown): Promise<string> {
  const mode = h.config.actions[action] ?? "never";
  if (mode === "never") throw new Error(`the action ${action} is never allowed`);
  if (!a.permissions.actions.includes(action)) throw new Error(`you do not hold the permission for the action ${action}`);
  if (a.tainted) throw new Error("you have read text from outside, so you can no longer ask for actions");
  return submit(h, a.id, action, tool, args);
}

// Records a request and handles it by its mode. The harness uses this directly for its own actions.
export async function submit(h: Harness, who: string, action: string, tool: string, args: unknown): Promise<string> {
  const mode = h.config.actions[action] ?? "never";
  if (mode === "never") throw new Error(`the action ${action} is never allowed`);
  const record = (status: ActionRow["status"], result: string | null = null) =>
    Number(h.db.run("insert into actions (at, agent, action, tool, args, status, result) values (?, ?, ?, ?, ?, ?, ?)", [now(), who, action, tool, JSON.stringify(args), status, result]).lastInsertRowid);
  if (mode === "shadow") {
    record("shadow");
    return "Recorded. This kind of action is in shadow mode, so nothing was done.";
  }
  if (mode === "approval") return `Request #${record("pending")} is waiting for a person to approve. Nothing has been done yet.`;
  const id = record("pending");
  return run(h, id, null);
}

async function run(h: Harness, id: number, by: string | null): Promise<string> {
  const row = h.db.query<ActionRow, [number]>("select * from actions where id = ?").get(id)!;
  const finish = (status: ActionRow["status"], result: string) => {
    h.db.run("update actions set status = ?, result = ?, decided_by = ?, decided_at = ? where id = ?", [status, result, by, now(), id]);
    return result;
  };
  try {
    const result = finish("done", await h.executors.get(row.tool)!(JSON.parse(row.args)));
    // Fixed means the checks pass again, so every false claim is re-checked after an action.
    h.db.run("update claims set state = 'unchecked', reason = ? where state = 'false'", [`re-check after the action ${row.action} (#${id})`]);
    return result;
  } catch (e) {
    finish("failed", (e as Error).message);
    throw e;
  }
}

// A person approves or denies a waiting request. The harness then carries it out itself.
export async function decide(h: Harness, id: number, by: string, approve: boolean): Promise<string> {
  const row = h.db.query<ActionRow, [number]>("select * from actions where id = ?").get(id);
  if (approve && row && (h.config.actions[row.action] ?? "never") === "never") throw new Error(`the action ${row.action} is never allowed`);
  // Claiming the row first means two clicks cannot run the action twice.
  const claimed = h.db.run("update actions set status = ?, decided_by = ?, decided_at = ? where id = ? and status = 'pending'", [approve ? "running" : "denied", by, now(), id]);
  if (!claimed.changes) throw new Error(`request #${id} is not waiting for a decision`);
  return approve ? run(h, id, by) : "denied";
}
