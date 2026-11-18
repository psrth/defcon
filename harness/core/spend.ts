// What defcon has spent on model calls. The monthly limit and every agent's budget are checked against this.
import type { Database } from "bun:sqlite";

export function init(db: Database) {
  db.exec("create table if not exists spend (agent text not null, at integer not null, usd real not null)");
}

export function charge(db: Database, agent: string, usd: number, now = Math.floor(Date.now() / 1000)) {
  db.run("insert into spend (agent, at, usd) values (?, ?, ?)", [agent, now, usd]);
}

const total = (db: Database, where: string, arg: string | number) =>
  db.query<{ usd: number }, [string | number]>(`select coalesce(sum(usd), 0) usd from spend where ${where}`).get(arg)!.usd;

export const spentBy = (db: Database, agent: string) => total(db, "agent = ?", agent);

export function spentThisMonth(db: Database, now = new Date()) {
  return total(db, "at >= ?", Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1) / 1000);
}
