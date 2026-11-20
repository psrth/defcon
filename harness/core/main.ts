// Entry point for `bun start`. Defcon is a server: this brings up the harness and raises the first event.
import { mkdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import local from "../infra/extend/local.ts";
import { type Adapter, bindAddress, gvisor, selfTest } from "../infra/sandbox.ts";
import * as actions from "./actions.ts";
import * as agents from "./agents.ts";
import * as capacity from "./capacity.ts";
import { load, secret } from "./config.ts";
import * as dashboard from "./dashboard.ts";
import * as events from "./events.ts";
import * as graph from "./graph.ts";
import { connect } from "./mcp.ts";
import { http } from "./probe.ts";
import * as proxy from "./proxy.ts";
import * as queue from "./queue.ts";
import { serve } from "./server.ts";
import * as spend from "./spend.ts";
import * as swarm from "./swarm.ts";
import { tools } from "./tools.ts";

// Defcon is a server. One failed call, to a model or a tool, is logged and must never stop it.
process.on("unhandledRejection", (e) => console.error("defcon: an error was not handled:", e));
process.on("uncaughtException", (e) => console.error("defcon: an error was not handled:", e));

const PORTS = { api: 7300, proxy: 7301, dashboard: 7333 };
const LOCAL = "127.0.0.1";
const root = resolve(import.meta.dir, "../..") + "/";
const config = await load(process.argv[2] ?? join(root, "defcon.yaml"));
secret(config.models.key); // fail now, not on the first model call

await mkdir(join(root, "data"), { recursive: true });
const db = graph.open(join(root, "data/defcon.db"));
const host = await bindAddress();
const h: agents.Harness = {
  db,
  config,
  root,
  targets: resolve(root, config.targets),
  url: `http://${LOCAL}:${PORTS.api}`,
  adapters: [],
  sandboxes: new Map(),
  proxyKeys: new Map(),
  starved: { ids: new Set(), since: null, last: Date.now() },
  tools: [],
  executors: new Map(),
  waiting: new Map(),
};
agents.init(db);
spend.init(db);
actions.init(h);
swarm.init(h);
queue.init(db);
h.tools = [...tools, http, ...swarm.tools, ...(await connect(h))];

serve(h, LOCAL, PORTS.api); // agents run on this machine; no sandbox can reach this
dashboard.serve(h, PORTS.dashboard);
// Only a running sandbox may fetch packages. Packages are text from outside, so the agent it belongs to is marked.
proxy.serve(PORTS.proxy, host, (key) => {
  if (!h.proxyKeys.has(key)) return false;
  const agent = h.proxyKeys.get(key);
  if (agent) agents.taint(db, agent);
  return true;
});

if (await gvisor()) {
  const adapter = local({ max_agents: config.sandbox.max_sandboxes, ports: PORTS });
  h.proxyKeys.set("selftest", null);
  await selfTest(adapter);
  h.adapters.push(adapter);
  console.log("harness : sandbox self-test passed (Docker with gVisor)");
  // Adapters for more machines. They are loaded now and used only once extend_capacity is allowed.
  const more = config.sandbox.extend.map(async (e) => (await import(join(root, "harness/infra/extend", `${e.use}.ts`))).default({ ...e, ports: PORTS }) as Adapter);
  capacity.init(h, await Promise.all(more));
} else {
  console.log("harness : gVisor is not registered with Docker. Workers will only read. Nothing from a target will be run, and every adversarial check stays unchecked.");
}

const modes = Object.entries(config.actions).map(([a, m]) => `${a}: ${m}`).join(", ");
console.log(`harness : started. Dashboard: http://127.0.0.1:${PORTS.dashboard}. Actions: ${modes || "none"}`);
// The queue does the orchestration: at most max_agents jobs at once, and nothing new once the month's limit is spent.
let warned = false;
queue.run(db, swarm.processors(h), {
  concurrency: () => config.sandbox.max_agents,
  paused: () => {
    const over = spend.spentThisMonth(db) >= config.spend.monthly_usd;
    if (over && !warned) console.log("harness : the monthly spend limit is reached. No new job starts, and the claims not reached stay unchecked.");
    return (warned = over);
  },
  onEnd: (job, state, result) => console.log(`job     : ${job.id.slice(0, 70)} - ${state}${state === "completed" ? "" : `: ${result.slice(0, 120)}`}`),
});
await events.run(h, swarm.ttlSeconds(config.discover_every));
