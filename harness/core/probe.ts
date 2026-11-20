// Black-box platform mode. A target can be a live platform, described by targets/<name>/platform.yaml,
// instead of source. Workers probe it with the http tool. The credential stays in this process: the agent
// calls http, and the harness attaches the auth header, exactly as it does the model key. The agent never
// sees the token, and no sandbox is involved — probing runs here, next to the harness.
import { join } from "node:path";
import { YAML } from "bun";
import type { Harness } from "./agents.ts";
import { secret } from "./config.ts";
import { type Tool, schema } from "./tools.ts";

const { text, object } = schema;

// What a platform.yaml holds. `hosts` are probed anonymously (the deployed app). `api` is a base whose
// requests get an auth header added here and whose locked query params the agent cannot change (tenant scope).
export type Manifest = {
  platform: string;
  hosts?: string[];
  api?: { host: string; auth: string; header?: string; scheme?: string; lock_query?: Record<string, string> };
  rate_limit_qps?: number;
  rate_limit_group?: string; // one bucket name; several manifests that share it stay under one QPS together
};

const cache = new Map<string, Manifest | null>();
export async function manifest(h: Harness, target: string): Promise<Manifest | null> {
  if (!cache.has(target)) {
    const f = Bun.file(join(h.targets, target, "platform.yaml"));
    cache.set(target, (await f.exists()) ? (YAML.parse(await f.text()) as Manifest) : null);
  }
  return cache.get(target) ?? null;
}
export const isPlatform = (h: Harness, target: string) => manifest(h, target).then((m) => !!m);

// eTLD+1-ish: the last two labels. Enough to keep every vercel.com host in one bucket.
const group = (m: Manifest, host: string) => m.rate_limit_group ?? host.split(".").slice(-2).join(".");

// One shared token bucket per group, advanced synchronously before any await, so N concurrent workers
// together never send faster than the group's QPS.
const buckets = new Map<string, number>();
async function slot(key: string, qps: number) {
  const gap = 1000 / Math.max(qps, 0.1);
  const at = Math.max(Date.now(), buckets.get(key) ?? 0);
  buckets.set(key, at + gap);
  const wait = at - Date.now();
  if (wait > 0) await Bun.sleep(wait);
}

const BLOCKED = [/^169\.254\./, /^metadata(\.|$)/i, /^10\./, /^192\.168\./, /^172\.(1[6-9]|2\d|3[01])\./];
const LIMIT = 40_000;
const clip = (s: string) => (s.length > LIMIT ? s.slice(0, LIMIT) + `\n[cut: ${s.length - LIMIT} more characters]` : s);

function reach(m: Manifest, host: string): "api" | "app" | null {
  if (m.api && host === m.api.host) return "api";
  if ((m.hosts ?? []).includes(host)) return "app";
  return null;
}

export const http: Tool = {
  name: "http",
  description:
    "Send one HTTP request to your platform and read the response. You may only reach the hosts your platform allows; everything else is refused. Requests to the platform's API host are authenticated for you — you never handle the credential, and you cannot change its locked parameters. Redirects are not followed: you get the 3xx and its Location, and must send the next request yourself. Requests are rate-limited.",
  parameters: object(
    {
      url: text("the full URL, e.g. https://api.vercel.com/v2/user. Its host must be one your platform allows"),
      method: text("GET, POST, PUT, PATCH, DELETE, HEAD or OPTIONS. GET if left out"),
      headers: { type: "object", description: "request headers as a flat object of strings", additionalProperties: { type: "string" } },
      body: text("the request body, as a string"),
    },
    ["url"],
  ),
  roles: ["worker"],
  async run(h, a, args) {
    let url: URL;
    try {
      url = new URL(String(args.url));
    } catch {
      throw new Error(`not a valid URL: ${args.url}`);
    }
    if (url.protocol !== "https:" && !(url.protocol === "http:" && (url.hostname === "127.0.0.1" || url.hostname === "localhost"))) throw new Error("only https is allowed (http only for local 127.0.0.1)");
    if (url.host === new URL(h.url).host) throw new Error("the harness is not a target");

    let chosen: { m: Manifest; kind: "api" | "app"; target: string } | null = null;
    for (const t of a.permissions.targets) {
      const m = await manifest(h, t);
      const kind = m && reach(m, url.hostname);
      if (m && kind) {
        chosen = { m, kind, target: t };
        break;
      }
    }
    if (!chosen) throw new Error(`${url.hostname} is not in your platform's allowlist`);
    if (url.hostname !== "127.0.0.1" && url.hostname !== "localhost" && BLOCKED.some((re) => re.test(url.hostname))) throw new Error(`${url.hostname} is a private or metadata address and is blocked`);

    const headers = new Headers((args.headers as Record<string, string>) ?? {});
    const { m, kind } = chosen;
    if (kind === "api" && m.api) {
      headers.set(m.api.header ?? "Authorization", `${m.api.scheme ?? "Bearer"} ${secret(m.api.auth)}`.trim());
      for (const [k, v] of Object.entries(m.api.lock_query ?? {})) url.searchParams.set(k, v);
    }
    await slot(group(m, url.hostname), m.rate_limit_qps ?? 5);
    const method = String(args.method ?? "GET").toUpperCase();
    const res = await fetch(url, { method, headers, body: args.body != null && method !== "GET" && method !== "HEAD" ? String(args.body) : undefined, redirect: "manual" }).catch((e) => {
      throw new Error(`the request could not be sent: ${(e as Error).message}`);
    });
    const shown = [...res.headers].filter(([k]) => !/^set-cookie$/i.test(k)).map(([k, v]) => `${k}: ${v}`).join("\n");
    return clip(`HTTP ${res.status} ${res.statusText}\n${shown}\n\n${await res.text()}`);
  },
};
