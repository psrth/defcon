// What agents can reach: their own instructions, their tools, and the model gateway. Nothing else.
import { report as selfTestReport } from "../infra/sandbox.ts";
import { type Agent, type Harness, find, remaining, trace } from "./agents.ts";
import { secret } from "./config.ts";
import { charge, spentThisMonth } from "./spend.ts";
import { allowed, call } from "./tools.ts";

const json = (body: unknown, status = 200) => Response.json(body, { status });

export function serve(h: Harness, hostname: string, port: number) {
  return Bun.serve({
    hostname,
    port,
    idleTimeout: 0,
    async fetch(req) {
      const path = new URL(req.url).pathname;
      const selftest = /^\/selftest\/([\w-]+)\/(\w+)$/.exec(path);
      if (selftest) return json({ ok: !!selfTestReport(selftest[1]!, selftest[2]!) });

      const a = find(h.db, "token", req.headers.get("authorization")?.replace(/^Bearer /, "") ?? "");
      if (!a || a.status !== "running") return json({ error: "unknown agent" }, 401);

      if (path === "/me") return json({ id: a.id, role: a.role, model: a.model, prompt: a.prompt, task: a.task, sandbox: !!a.sandboxed });
      if (a.role === "test" && path !== "/done") return json({ error: "a saved test has no tools and no model" }, 403);
      if (path === "/tools") return json(allowed(h, a).map(({ name, description, parameters }) => ({ name, description, parameters })));
      // A request can come from anything inside the sandbox, not only the agent program, so its body is not trusted to parse.
      const body = async () => (await req.json().catch(() => null)) as Record<string, unknown> | null;
      if (path === "/tool") {
        const sent = await body();
        if (typeof sent?.name !== "string") return json({ error: "send JSON with a tool name and its arguments" }, 400);
        return call(h, a, sent.name, sent.arguments).then((text) => json({ text }), (e) => json({ error: (e as Error).message }, 400));
      }
      if (path === "/done") {
        h.waiting.get(a.id)?.(String((await body())?.report ?? "(the agent finished without a report)"));
        return json({ ok: true });
      }
      if (path === "/v1/chat/completions") return gateway(h, a, req);
      return json({ error: "not found" }, 404);
    },
  });
}

// Model calls go through here. The harness adds the provider key, picks the model, and counts the cost.
async function gateway(h: Harness, a: Agent, req: Request): Promise<Response> {
  const refuse = (why: string) => json({ error: { message: why } }, 402);
  if (spentThisMonth(h.db) >= h.config.spend.monthly_usd) return refuse("the monthly spend limit is reached");
  if (remaining(h.db, a) <= 0) return refuse("this agent's budget is spent");

  const m = h.config.models;
  const sent = await req.json().catch(() => null);
  if (!sent || typeof sent !== "object") return json({ error: { message: "send a JSON chat completion request" } }, 400);
  const body = { ...(sent as object), model: m[a.model], stream_options: { include_usage: true }, usage: { include: true } };
  // The provider being unreachable is the agent's problem to retry, never a reason for the harness to stop.
  const res = await fetch(`${m.base_url.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: { authorization: `Bearer ${secret(m.key)}`, "content-type": "application/json" },
    body: JSON.stringify(body),
  }).catch((e) => new Response(JSON.stringify({ error: { message: `the model provider could not be reached: ${(e as Error).message}` } }), { status: 502 }));
  if (!res.ok || !res.body) {
    const error = await res.text();
    await trace(h, a.id, { kind: "model", model: body.model, request: body, status: res.status, error });
    return new Response(error, { status: res.status });
  }
  const [toAgent, toHarness] = res.body.tee();
  new Response(toHarness).text().then(async (response) => {
    // The provider's last message carries the usage, whether it streamed or not.
    let usage: { cost?: number; prompt_tokens?: number; completion_tokens?: number } | undefined;
    for (const line of response.split("\n")) {
      const data = line.replace(/^data: /, "");
      if (data.startsWith("{")) usage = JSON.parse(data).usage ?? usage;
    }
    const price = m.prices?.[a.model];
    const cost = usage?.cost ?? (price && usage ? ((usage.prompt_tokens ?? 0) * price.input + (usage.completion_tokens ?? 0) * price.output) / 1e6 : undefined);
    // A call whose cost is unknown counts as the agent's whole budget, so a limit is never passed unseen.
    charge(h.db, a.id, cost ?? remaining(h.db, a));
    await trace(h, a.id, { kind: "model", model: body.model, request: body, response, cost: cost ?? "unknown" });
  }).catch((e) => trace(h, a.id, { kind: "model", model: body.model, request: body, error: `the response was cut off: ${(e as Error).message}` }));
  return new Response(toAgent, { status: res.status, headers: { "content-type": res.headers.get("content-type") ?? "application/json" } });
}
