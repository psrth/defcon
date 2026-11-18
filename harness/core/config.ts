// Loads defcon.yaml. The file says where a token lives; it never contains the token.
import { YAML } from "bun";

export type Mode = "shadow" | "approval" | "automatic" | "never";
export type Config = {
  // `prices` (US dollars per million tokens) is only needed when the provider does not report what each call cost.
  models: { base_url: string; key: string; smart: string; small: string; prices?: Record<"smart" | "small", { input: number; output: number }> };
  sandbox: { provider: "docker"; max_agents: number; max_sandboxes: number; extend: { use: string; max_agents: number }[] };
  spend: { monthly_usd: number };
  targets: string;
  discover_every?: string; // how often the discovery waves run again, e.g. 7d
  actions: Record<string, Mode>;
};

const MODES = ["shadow", "approval", "automatic", "never"];

export async function load(path = "defcon.yaml"): Promise<Config> {
  const c = YAML.parse(await Bun.file(path).text()) as Config;
  const need = (ok: unknown, what: string) => {
    if (!ok) throw new Error(`${path}: ${what}`);
  };
  for (const k of ["base_url", "key", "smart", "small"] as const) need(typeof c.models?.[k] === "string", `models.${k} is missing`);
  secret(c.models.key, false);
  need(c.sandbox?.provider === "docker", "sandbox.provider must be docker");
  need(c.sandbox.max_agents > 0 && c.sandbox.max_sandboxes > 0, "sandbox.max_agents and sandbox.max_sandboxes must be above 0");
  c.sandbox.extend ??= [];
  need(c.spend?.monthly_usd > 0, "spend.monthly_usd must be above 0");
  need(typeof c.targets === "string", "targets is missing");
  for (const [action, mode] of Object.entries((c.actions ??= {}))) need(MODES.includes(mode), `actions.${action} must be one of ${MODES.join(", ")}`);
  return c;
}

// Turns "env:NAME" into the value of that variable. Anything else is refused, so a token pasted into a file never works.
export function secret(ref: string, read = true): string {
  if (!/^env:\w+$/.test(ref)) throw new Error(`a credential must be written as env:NAME, never as the value itself`);
  const value = process.env[ref.slice(4)];
  if (read && !value) throw new Error(`the environment variable ${ref.slice(4)} is not set`);
  return value ?? "";
}
