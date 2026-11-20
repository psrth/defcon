// The tools the harness itself gives agents. Every call is checked against the agent's permissions first.
import { readdir, realpath } from "node:fs/promises";
import { join } from "node:path";
import { type Agent, type Harness, type Role, trace } from "./agents.ts";

export type Tool = {
  name: string;
  description: string;
  parameters: object;
  roles: Role[];
  // "sandbox": only for a worker that has a sandbox. "reader": only for a worker that has none.
  where?: "sandbox" | "reader";
  run?: (h: Harness, a: Agent, args: any) => Promise<string> | string;
};

const text = (description: string) => ({ type: "string", description });
const list = (description: string) => ({ type: "array", items: { type: "string" }, description });
const object = (properties: Record<string, object>, required = Object.keys(properties)) => ({ type: "object", properties, required });
export const schema = { text, list, object };

export function allowed(h: Harness, a: Agent): Tool[] {
  return h.tools.filter(
    (t) => t.roles.includes(a.role) && a.permissions.tools.includes(t.name) && (!t.where || (t.where === "sandbox") === !!a.sandboxed),
  );
}

export async function call(h: Harness, a: Agent, name: string, args: unknown): Promise<string> {
  const tool = allowed(h, a).find((t) => t.name === name);
  let out: string;
  try {
    if (!tool?.run) throw new Error(`you may not use the tool ${name}`);
    out = await tool.run(h, a, args);
  } catch (e) {
    await trace(h, a.id, { kind: "tool", name, args, error: (e as Error).message });
    throw e;
  }
  await trace(h, a.id, { kind: "tool", name, args, result: out });
  return out;
}

export async function prompt(h: Harness, role: Role, skill?: string, variant?: string): Promise<string> {
  if (skill && !/^[\w-]+$/.test(skill)) throw new Error(`no such skill: ${skill}`);
  if (variant && !/^[\w-]+$/.test(variant)) throw new Error(`no such skill variant: ${variant}`);
  const base = Bun.file(join(h.root, "swarm/prompts", `${role}.md`));
  // A variant file (e.g. adversarial.blackbox.md) replaces the base skill when it exists; otherwise fall back.
  const variantFile = skill && variant && Bun.file(join(h.root, "swarm/skills", `${skill}.${variant}.md`));
  const how = skill && ((variantFile && (await variantFile.exists()) && variantFile) || Bun.file(join(h.root, "swarm/skills", `${skill}.md`)));
  if (skill && how && !(await how.exists())) throw new Error(`no such skill: ${skill}`);
  return [(await base.exists()) ? await base.text() : "", how ? await how.text() : ""].filter(Boolean).join("\n\n");
}

// Turns a path an agent gave into a real path, and refuses anything outside the agent's targets.
async function inTargets(h: Harness, a: Agent, path: string): Promise<string> {
  const real = await realpath(join(h.targets, path)).catch(() => "");
  for (const t of a.permissions.targets) {
    const root = await realpath(join(h.targets, t)).catch(() => null);
    if (root && (real === root || real.startsWith(root + "/"))) return real;
  }
  throw new Error(`${path} does not exist inside your targets: ${a.permissions.targets.join(", ")}`);
}

const LIMIT = 40_000;
const clip = (s: string) => (s.length > LIMIT ? s.slice(0, LIMIT) + `\n[cut: ${s.length - LIMIT} more characters]` : s);

export const tools: Tool[] = [
  {
    name: "shell",
    description: "Run a shell command inside your sandbox. Your targets are mounted read-only under /targets. Work in /work. Packages install from the usual registries; nothing else on the internet is reachable.",
    parameters: object({ command: text("the command, run with sh -c") }),
    roles: ["worker"],
    where: "sandbox",
    run(h, a, args) {
      const box = h.sandboxes.get(a.id);
      if (!box) throw new Error("you have no sandbox");
      return box.exec(a.id, String(args.command));
    },
  },
  {
    name: "read_file",
    description: "Read a file under targets/.",
    parameters: object({ path: text("path relative to targets/"), from_line: { type: "number", description: "first line to return, starting at 1" } }, ["path"]),
    roles: ["worker"],
    where: "reader",
    async run(h, a, args) {
      const lines = (await Bun.file(await inTargets(h, a, args.path)).text()).split("\n");
      return clip(lines.slice(Math.max(0, (args.from_line ?? 1) - 1)).join("\n"));
    },
  },
  {
    name: "list_files",
    description: "List one folder under targets/.",
    parameters: object({ path: text("path relative to targets/") }),
    roles: ["worker"],
    where: "reader",
    async run(h, a, args) {
      const entries = await readdir(await inTargets(h, a, args.path), { withFileTypes: true });
      return clip(entries.map((e) => e.name + (e.isDirectory() ? "/" : "")).join("\n"));
    },
  },
  {
    name: "search",
    description: "Search file contents under targets/ for a fixed string. Returns matching lines with file and line number.",
    parameters: object({ text: text("the exact text to look for"), path: text("path relative to targets/") }),
    roles: ["worker"],
    where: "reader",
    async run(h, a, args) {
      const dir = await inTargets(h, a, args.path);
      const out = await new Response(Bun.spawn(["grep", "-rnIF", "--", String(args.text), dir], { stderr: "ignore" }).stdout).text();
      return clip(out.replaceAll(h.targets + "/", "")) || "no matches";
    },
  },
];
