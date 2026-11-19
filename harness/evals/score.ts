// Scores a run against a test system's answer key: `bun harness/evals/score.ts billing-api`.
// A safe twin found false is a false alarm.
import { Database } from "bun:sqlite";
import { join, resolve } from "node:path";
import { YAML } from "bun";
import * as graph from "../core/graph.ts";

type Entry = { what: string; match: string[] };
const name = process.argv[2] ?? "billing-api";
const root = resolve(import.meta.dir, "../..");
const key = YAML.parse(await Bun.file(join(import.meta.dir, "systems", `${name}.key.yaml`)).text()) as { flaws: (Entry & { id: string; level?: string; proof?: string; twin: Entry })[] };
const db = new Database(join(root, "data/defcon.db"), { readonly: true });

// A flaw counts as found when a claim the swarm itself found false is about it. `match` is tested against
// the claim's own words. `proof`, where the key gives one, is a pattern tested against its counterexample,
// for flaws that surface under a claim about something else.
const claims = db.query<{ id: string; statement: string; state: string | null }, []>("select id, statement, state from claims").all();
const falses = claims
  .filter((c) => c.state === "false")
  .map((c) => {
    const evidence = db.query<{ evidence: string }, [string]>("select evidence from history where claim = ? order by rowid desc limit 1").get(c.id)?.evidence;
    return { words: `${c.id} ${c.statement}`.toLowerCase(), counterexample: String(JSON.parse(evidence ?? "{}").counterexample ?? "") };
  });
const about = (e: Entry & { proof?: string }) =>
  falses.some((f) => e.match.some((m) => f.words.includes(m.toLowerCase())) || (!!e.proof && new RegExp(e.proof, "is").test(f.counterexample)));

let found = 0;
let alarms = 0;
const levels: Record<string, [number, number]> = {};
for (const f of key.flaws) {
  const hit = about(f);
  const alarm = about(f.twin);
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
console.log("The match is by words and patterns. Read the false claims in the dashboard before trusting this number.");
