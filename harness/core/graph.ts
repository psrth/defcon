// The assumption graph: claims, the links between them, and the rules that set state.
// Nothing in here knows about agents or models.
import { Database } from "bun:sqlite";

export type State = "true" | "false" | "unchecked" | "accepted";
export type Risk = "high" | "medium" | "low";

type Row = {
  id: string;
  risk: Risk | null;
  state: Exclude<State, "accepted"> | null;
  checked_at: number | null;
  ttl: number | null;
  accepted_until: number | null;
};

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
// A claim found twice in different words has the same subject and kind, so it is stored once.
export const identity = (subject: string, kind: string) => `${norm(subject)} | ${norm(kind)}`;
export const TOP = identity("our systems", "are secure");

const seconds = () => Math.floor(Date.now() / 1000);

export function open(path = "data/defcon.db") {
  const db = new Database(path, { create: true });
  db.exec("pragma journal_mode = wal; pragma foreign_keys = on;");
  db.exec(`
    create table if not exists claims (
      id text primary key,
      subject text not null,
      kind text not null,
      statement text not null,
      origin text not null check (origin in ('swarm', 'person')),
      risk text check (risk in ('high', 'medium', 'low')),
      base integer not null default 0,
      state text check (state in ('true', 'false', 'unchecked')),
      reason text,
      checked_at integer,
      ttl integer,
      accepted_by text,
      accepted_until integer
    );
    create table if not exists links (
      parent text not null references claims(id),
      child text not null references claims(id),
      control text,
      primary key (parent, child)
    );
    create table if not exists dependencies (
      claim text not null references claims(id),
      path text not null,
      primary key (claim, path)
    );
    create table if not exists history (
      claim text not null references claims(id),
      at integer not null,
      model text not null,
      state text not null,
      evidence text not null
    );
  `);
  // Nothing is assumed safe at the start: the top claim is held unchecked until discovery has run.
  db.run(
    `insert or ignore into claims (id, subject, kind, statement, origin, state, reason)
     values (?, 'our systems', 'are secure', 'Our systems are secure', 'swarm', 'unchecked', 'discovery has not run yet')`,
    [TOP],
  );
  return db;
}

// Called once discovery has put claims under the top claim. From then on its state comes from them.
export function discovered(db: Database) {
  db.run("update claims set state = null, reason = null where id = ? and reason = 'discovery has not run yet'", [TOP]);
}

// Every claim above this one. Reading upward from a false claim gives the attack path.
export function above(db: Database, id: string): string[] {
  return db
    .query<{ id: string }, [string]>(
      `with recursive up(id) as (
         select parent from links where child = ?
         union
         select parent from links join up on links.child = up.id
       ) select id from up`,
    )
    .all(id)
    .map((r) => r.id);
}

export function addClaim(
  db: Database,
  c: {
    subject: string;
    kind: string;
    statement: string;
    parent: string;
    origin?: "swarm" | "person";
    risk?: Risk;
    // Claims under one parent that share a control name cover the same thing: one holding is enough.
    control?: string;
    // A base assumption cannot be checked any further. It is held true and listed.
    base?: boolean;
    ttl?: number;
    dependencies?: string[];
  },
): string {
  const id = identity(c.subject, c.kind);
  if (id === c.parent || above(db, c.parent).includes(id)) {
    throw new Error(`link would make a loop: ${c.parent} -> ${id}`);
  }
  db.transaction(() => {
    db.run(
      `insert or ignore into claims (id, subject, kind, statement, origin, risk, base, state, reason, ttl)
       values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        c.subject,
        c.kind,
        c.statement,
        c.origin ?? "swarm",
        c.risk ?? null,
        c.base ? 1 : 0,
        c.base ? "true" : null,
        c.base ? "base assumption" : null,
        c.ttl ?? null,
      ],
    );
    db.run("insert or ignore into links (parent, child, control) values (?, ?, ?)", [c.parent, id, c.control ?? null]);
    for (const path of c.dependencies ?? []) {
      db.run("insert or ignore into dependencies (claim, path) values (?, ?)", [id, path]);
    }
  })();
  return id;
}

export function setRisk(db: Database, id: string, risk: Risk) {
  db.run("update claims set risk = ? where id = ?", [risk, id]);
}

// What the claim's own last check says, before anything under it is considered.
function own(c: Row, now: number): State | null {
  if (c.accepted_until !== null && c.accepted_until > now) return "accepted";
  if (c.state === "true" && c.ttl !== null && c.checked_at !== null && c.checked_at + c.ttl < now) return "unchecked";
  return c.state;
}

const row = (db: Database, id: string) => {
  const c = db.query<Row, [string]>("select * from claims where id = ?").get(id);
  if (!c) throw new Error(`no such claim: ${id}`);
  return c;
};
const under = (db: Database, id: string) =>
  db.query<{ child: string; control: string | null }, [string]>("select child, control from links where parent = ?").all(id);

// A claim is true when its own check holds and every claim under it is true.
// An accepted claim does not make the claims above it false.
export function state(db: Database, id: string, now = seconds(), memo = new Map<string, State>()): State {
  const known = memo.get(id);
  if (known) return known;
  const mine = own(row(db, id), now);
  const kids = under(db, id);
  let result: State;
  if (mine === "accepted") result = "accepted";
  else if (!kids.length) result = mine ?? "unchecked";
  else {
    const controls = new Map<string, State[]>();
    for (const k of kids) {
      const key = k.control ?? k.child;
      controls.set(key, [...(controls.get(key) ?? []), state(db, k.child, now, memo)]);
    }
    const parts: State[] = [mine ?? "true"];
    for (const s of controls.values()) {
      parts.push(s.includes("true") ? "true" : s.includes("unchecked") ? "unchecked" : s.includes("accepted") ? "true" : "false");
    }
    result = parts.includes("false") ? "false" : parts.includes("unchecked") ? "unchecked" : "true";
  }
  memo.set(id, result);
  return result;
}

// What the top claim shows, e.g. { state: "false", counts: { "false: high": 2, "unchecked: medium": 1 } }.
export function summary(db: Database, id = TOP, now = seconds()) {
  const counts: Record<string, number> = {};
  const seen = new Set<string>();
  const walk = (id: string) => {
    if (seen.has(id)) return;
    seen.add(id);
    const c = row(db, id);
    const kids = under(db, id);
    const mine = own(c, now) ?? (kids.length ? "true" : "unchecked");
    if (mine !== "true") {
      const key = `${mine}: ${c.risk ?? "unrated"}`;
      counts[key] = (counts[key] ?? 0) + 1;
    }
    if (mine !== "accepted") for (const k of kids) walk(k.child);
  };
  walk(id);
  return { state: state(db, id, now), counts };
}

// The harness sets the state by rule, from what a check produced.
// True: an argument that survived an adversarial attempt, or a proof.
// False: a counterexample. Unchecked: anything else, with the reason.
export function settle(
  db: Database,
  id: string,
  e: { model: string; argument?: string; attempt?: string; counterexample?: string; proof?: string; reason?: string },
  now = seconds(),
): State {
  const s = e.counterexample ? "false" : e.proof || (e.argument && e.attempt) ? "true" : "unchecked";
  db.transaction(() => {
    db.run("update claims set state = ?, reason = ?, checked_at = ? where id = ?", [s, e.reason ?? null, now, id]);
    if (s === "true") db.run("update claims set accepted_by = null, accepted_until = null where id = ?", [id]);
    db.run("insert into history (claim, at, model, state, evidence) values (?, ?, ?, ?, ?)", [id, now, e.model, s, JSON.stringify(e)]);
  })();
  return s;
}

export function markUnchecked(db: Database, ids: string[], reason: string) {
  const mark = db.query("update claims set state = 'unchecked', reason = ? where id = ? and base = 0");
  db.transaction(() => ids.forEach((id) => mark.run(reason, id)))();
}

// The code filter: a change to these paths marks the claims that depend on them.
// A dependency on a folder covers every file in it.
export function invalidate(db: Database, paths: string[], reason: string): string[] {
  const hit = db.query<{ claim: string }, [string, string]>(
    "select claim from dependencies where path = ?1 or substr(?2, 1, length(path) + 1) = path || '/'",
  );
  const ids = [...new Set(paths.flatMap((p) => hit.all(p, p).map((r) => r.claim)))];
  markUnchecked(db, ids, reason);
  return ids;
}

// The claims that need a check: marked unchecked, past their TTL, or never checked with nothing under them.
export function unchecked(db: Database, now = seconds()): string[] {
  return db
    .query<{ id: string }, [number, number]>(
      `select id from claims c
       where base = 0 and (accepted_until is null or accepted_until <= ?1) and (
         state = 'unchecked'
         or (state = 'true' and ttl is not null and checked_at + ttl < ?2)
         or (state is null and not exists (select 1 from links where parent = c.id)))`,
    )
    .all(now, now)
    .map((r) => r.id);
}

// A named person chooses to live with a false claim until a date.
export function accept(db: Database, id: string, by: string, until: number, now = seconds()) {
  if (state(db, id, now) !== "false") throw new Error(`only a false claim can be accepted: ${id}`);
  db.run("update claims set accepted_by = ?, accepted_until = ? where id = ?", [by, until, id]);
}
