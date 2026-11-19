// The program every agent runs: the loop between a model and its tools. It runs next to the harness,
// never inside a sandbox, and everything it does goes through the harness.
import { Agent } from "@earendil-works/pi-agent-core";
import { type Model, createModels, createProvider } from "@earendil-works/pi-ai";
import { openAICompletionsApi } from "@earendil-works/pi-ai/api/openai-completions.lazy";

const { HARNESS_URL, TOKEN } = process.env;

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

let report: string;
try {
  const me = await harness<{ model: string; prompt: string; task: string }>("/me");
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
          const { text } = await harness<{ text: string }>("/tool", { name: t.name, arguments: args });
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
