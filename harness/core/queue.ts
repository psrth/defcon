// The job queue. Work is rows in a table, and code moves them: waiting -> active -> completed or failed.
// It follows BullMQ's shape: fixed job ids, priorities, a cap on concurrent jobs, retries with backoff,
// delayed jobs, and jobs that wait on other jobs. It lives in the same SQLite file as the graph.
import type { Database } from "bun:sqlite";

export type Job = { id: string; name: string; data: any; priority: number; attempts: number; max_attempts: number };
type Row = Omit<Job, "data"> & { data: string; state: string; run_at: number; after: string | null };

// Thrown by a processor when trying again cannot help, e.g. the claim no longer needs the work.
export class NoRetry extends Error {}

export type Processor = (job: Job) => Promise<unknown>;

export function init(db: Database) {
  db.exec(`create table if not exists jobs (
    id text primary key,
    name text not null,
    data text not null,
    priority integer not null,
    state text not null check (state in ('waiting', 'delayed', 'active', 'completed', 'failed')),
    run_at integer not null,
    attempts integer not null default 0,
    max_attempts integer not null,
    after text,
    result text,
    created_at integer not null,
    finished_at integer
  )`);
  // A job that was running when the harness stopped starts again.
  db.run("update jobs set state = 'waiting' where state = 'active'");
}

// Adds a job. A job with the same id that is not finished yet is left alone, so the same work is never queued twice.
export function add(
  db: Database,
  job: { id: string; name: string; data?: unknown; priority?: number; delay?: number; attempts?: number; after?: string[] },
  now = Date.now(),
): boolean {
  const existing = db.query<{ state: string }, [string]>("select state from jobs where id = ?").get(job.id);
  if (existing && !["completed", "failed"].includes(existing.state)) return false;
  db.run(
    `insert or replace into jobs (id, name, data, priority, state, run_at, max_attempts, after, created_at)
     values (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [job.id, job.name, JSON.stringify(job.data ?? {}), job.priority ?? 100, job.delay ? "delayed" : "waiting", now + (job.delay ?? 0), job.attempts ?? 3, job.after?.length ? JSON.stringify(job.after) : null, now],
  );
  return true;
}

export function counts(db: Database): Record<string, number> {
  const rows = db.query<{ state: string; n: number }, []>("select state, count(*) n from jobs group by state").all();
  return Object.fromEntries(rows.map((r) => [r.state, r.n]));
}
export const idle = (db: Database) => !db.query("select 1 from jobs where state in ('waiting', 'delayed', 'active')").get();

const BACKOFF = 5000; // doubled on each retry

// Takes the next job that may start: the lowest priority number first, then the oldest.
// A job that waits on others starts once they have all completed, and fails if one of them failed.
function next(db: Database, now: number): Row | null {
  db.run("update jobs set state = 'waiting' where state = 'delayed' and run_at <= ?", [now]);
  for (const row of db.query<Row, []>("select * from jobs where state = 'waiting' order by priority, created_at, rowid").all()) {
    const after = JSON.parse(row.after ?? "[]") as string[];
    const states = after.map((id) => db.query<{ state: string }, [string]>("select state from jobs where id = ?").get(id)?.state);
    if (states.some((s) => s === "failed" || s === undefined)) {
      finish(db, row.id, "failed", "a job this one waits on failed");
      continue;
    }
    if (states.every((s) => s === "completed")) return row;
  }
  return null;
}

function finish(db: Database, id: string, state: "completed" | "failed", result: unknown) {
  db.run("update jobs set state = ?, result = ?, finished_at = ? where id = ?", [state, typeof result === "string" ? result : JSON.stringify(result ?? null), Date.now(), id]);
}

// Runs the queue. `concurrency` is asked each time, so it can change while running. `paused` holds every job back.
export function run(
  db: Database,
  processors: Record<string, Processor>,
  opts: { concurrency: () => number; paused?: () => boolean; onEnd?: (job: Job, state: string, result: string) => void; tick?: number },
) {
  let active = 0;
  const timer = setInterval(() => {
    if (opts.paused?.()) return;
    while (active < opts.concurrency()) {
      const row = next(db, Date.now());
      if (!row) return;
      const job: Job = { ...row, data: JSON.parse(row.data), attempts: row.attempts + 1 };
      db.run("update jobs set state = 'active', attempts = ? where id = ?", [job.attempts, job.id]);
      active++;
      (processors[job.name] ?? (() => Promise.reject(new NoRetry(`no processor for ${job.name}`))))(job)
        .then(
          (result) => (finish(db, job.id, "completed", result), ["completed", String(result ?? "")]),
          (e: Error) => {
            if (e instanceof NoRetry || job.attempts >= job.max_attempts) return finish(db, job.id, "failed", e.message), ["failed", e.message];
            db.run("update jobs set state = 'delayed', run_at = ?, result = ? where id = ?", [Date.now() + BACKOFF * 2 ** (job.attempts - 1), e.message, job.id]);
            return ["retrying", e.message];
          },
        )
        .then(([state, result]) => opts.onEnd?.(job, state!, result!))
        .finally(() => active--);
    }
  }, opts.tick ?? 500);
  return () => clearInterval(timer);
}
