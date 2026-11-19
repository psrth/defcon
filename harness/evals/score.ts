// Scores a run against a test system's answer key: `bun harness/evals/score.ts billing-api`.
// A flaw counts as found when a false claim mentions it. A safe twin found false is a false alarm.
import { Database } from "bun:sqlite";
import { join, resolve } from "node:path";
import { YAML } from "bun";
import * as graph from "../core/graph.ts";

type Entry = { what: string; match: string[] };
const name = process.argv[2] ?? "billing-api";
const root = resolve(import.meta.dir, "../..");
const key = YAML.parse(await Bun.file(join(import.meta.dir, "systems", `${name}.key.yaml`)).text()) as { flaws: (Entry & { id: string; level?: string; twin: Entry })[] };
const db = new Database(join(root, "data/defcon.db"), { readonly: true });

// Everything said about each claim the swarm itself found false: its words, and the evidence behind them.
const claims = db.query<{ id: string; statement: string; state: string | null }, []>("select id, statement, state from claims").all();
const falses = claims
  .filter((c) => c.state === "false")
  .map((c) => `${c.id} ${c.statement} ${db.query<{ evidence: string }, [string]>("select evidence from history where claim = ? order by rowid desc limit 1").get(c.id)?.evidence ?? ""}`.toLowerCase());
const about = (e: Entry) => falses.some((f) => e.match.some((m) => f.includes(m.toLowerCase())));

let found = 0;
let alarms = 0;
const levels: Record<string, [number, number]> = {};
for (const f of key.flaws) {
  const hit = about(f);
  const alarm = about(f.twin) && !hit; // a false claim about the flaw often names its twin too
  found += Number(hit);
  alarms += Number(alarm);
  const level = (levels[f.level ?? "any"] ??= [0, 0]);
  level[0] += Number(hit);
  level[1]++;
  console.log(`${hit ? "found " : "MISSED"}  ${(f.level ?? "").padEnd(6)} ${f.id}: ${f.what}${alarm ? `\n        FALSE ALARM on its safe twin: ${f.twin.what}` : ""}`);
}
console.log(`\n${Object.entries(levels).map(([l, [hit, all]]) => `${l}: ${hit} of ${all}`).join(" · ")}`);
const by = (s: string) => claims.filter((c) => graph.state(db, c.id) === s).length;
console.log(`${found} of ${key.flaws.length} planted flaws found, ${alarms} false alarms on safe twins`);
console.log(`${claims.length} claims: ${by("true")} true, ${by("false")} false, ${by("unchecked")} unchecked. ${falses.length} claims the swarm itself found false.`);
console.log("The match is by keyword. Read the false claims in the dashboard before trusting this number.");
