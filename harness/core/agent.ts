// The program every agent runs. A worker runs it inside a sandbox. It talks only to the harness.
import { connect } from "node:net";
import { Agent } from "@earendil-works/pi-agent-core";
import { type Model, createModels, createProvider } from "@earendil-works/pi-ai";
import { openAICompletionsApi } from "@earendil-works/pi-ai/api/openai-completions.lazy";

const { HARNESS_URL, TOKEN, SELFTEST, SANDBOX } = process.env;

// The harness's test of a sandbox: try to reach a forbidden address, then try to exceed the memory limit.
if (SELFTEST) {
  const say = (what: string) => fetch(`${HARNESS_URL}/selftest/${SELFTEST}/${what}`);
  const direct = await new Promise<boolean>((done) => {
    const s = connect({ host: "1.1.1.1", port: 80, timeout: 5000 }, () => done(true));
    s.on("error", () => done(false)).on("timeout", () => done(false));
  });
  const proxied = await fetch("http://example.com", { signal: AbortSignal.timeout(5000) }).then((r) => r.ok, () => false);
  await say(direct || proxied ? "reached" : "blocked");
  const hog = [];
  for (let i = 0; i < 200; i++) hog.push(new Uint8Array(64 * 2 ** 20).fill(1));
  await say("survived");
  process.exit(0);
}

async function harness<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(HARNESS_URL + path, {
    method: body ? "POST" : "GET",
    headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" },
    body: body && JSON.stringify(body),
  });
  const out = (await res.json()) as T & { error?: string };
  if (!res.ok) throw new Error(out.error ?? `the harness answered ${res.status}`);
  return out;
}

async function shell(command: string): Promise<string> {
  const proc = Bun.spawn(["sh", "-c", command], { cwd: "/work", stdout: "pipe", stderr: "pipe", timeout: 10 * 60_000 });
  const [out, err, code] = await Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text(), proc.exited]);
  const all = `${out}${err}`;
  return `${all.length > 40_000 ? `[cut: first ${all.length - 40_000} characters]\n${all.slice(-40_000)}` : all}\n[exit ${code}]`;
}

let report: string;
try {
  const me = await harness<{ role: string; model: string; prompt: string; task: string }>("/me");
  // A saved test: write its files, run its command, report what happened. No model is involved.
  if (me.role === "test" && SANDBOX) {
    const test = JSON.parse(me.task) as { files: { path: string; content: string }[]; command: string };
    for (const f of test.files) await Bun.write(`/work/${f.path}`, f.content);
    await harness("/done", { report: await shell(test.command) });
    process.exit(0);
  }
  const tools = await harness<{ name: string; description: string; parameters: object }[]>("/tools");

  // Model calls go to the harness, which holds the provider key. The token is all this agent has.
  const model: Model<"openai-completions"> = {
    id: me.model,
    name: me.model,
    api: "openai-completions",
    provider: "defcon",
    baseUrl: `${HARNESS_URL}/v1`,
    reasoning: false,
    input: ["text"],
    cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
    contextWindow: 128_000,
    maxTokens: 16_000,
  };
  const models = createModels();
  models.setProvider(
    createProvider({
      id: "defcon",
      name: "defcon",
      baseUrl: model.baseUrl,
      auth: { apiKey: { name: "defcon", resolve: async () => ({ auth: { apiKey: TOKEN } }) } },
      models: [model],
      api: openAICompletionsApi(),
    }),
  );

  const agent = new Agent({
    initialState: {
      systemPrompt: me.prompt,
      model,
      tools: tools.map((t) => ({
        ...t,
        label: t.name,
        execute: async (_id: string, args: any) => {
          const text = t.name === "shell" && SANDBOX ? await shell(args.command) : (await harness<{ text: string }>("/tool", { name: t.name, arguments: args })).text;
          return { content: [{ type: "text" as const, text }], details: {} };
        },
      })),
    },
    streamFn: models.streamSimple.bind(models),
    identity: { attribution: null },
  });
  await agent.prompt(me.task);

  const last = agent.state.messages.findLast((m) => m.role === "assistant");
  if (!last || last.stopReason === "error" || last.stopReason === "aborted") throw new Error(last?.errorMessage ?? "the model gave no answer");
  report = last.content.flatMap((c) => (c.type === "text" ? [c.text] : [])).join("\n") || "(the agent finished without a report)";
} catch (e) {
  report = `failed: ${(e as Error).message}`;
}
await harness("/done", { report });
process.exit(0);
