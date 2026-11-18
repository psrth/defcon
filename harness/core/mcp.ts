// The adapter in front of the MCP servers you bring. They run next to the harness and keep their own
// credentials. The adapter decides which of their tools each agent may call, and how.
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { YAML } from "bun";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { request } from "./actions.ts";
import { type Harness, type Role, taint } from "./agents.ts";
import { secret } from "./config.ts";
import type { Tool } from "./tools.ts";

type ServerFile = {
  command?: string[];
  url?: string;
  env?: Record<string, string>; // values are written as env:NAME
  tools: Record<
    string,
    {
      roles: Role[];
      outside?: boolean; // what it returns is text from outside
      action?: string; // it changes something: the kind of action, as named in defcon.yaml
      proof?: boolean; // its result can stand as proof of a claim
      lock?: Record<string, unknown>; // arguments the agent cannot choose
    }
  >;
};

export async function connect(h: Harness, dir = join(h.root, "connect/mcp")): Promise<Tool[]> {
  h.db.exec("create table if not exists proofs (id text primary key, agent text not null, tool text not null, args text not null, result text not null)");
  const tools: Tool[] = [];
  for (const file of (await readdir(dir)).filter((f) => f.endsWith(".yaml"))) {
    const server = file.replace(/\.yaml$/, "");
    const spec = YAML.parse(await Bun.file(join(dir, file)).text()) as ServerFile;
    const client = new Client({ name: "defcon", version: "0" });
    const env = Object.fromEntries(Object.entries(spec.env ?? {}).map(([k, v]) => [k, secret(v)]));
    await client.connect(spec.url ? new StreamableHTTPClientTransport(new URL(spec.url)) : new StdioClientTransport({ command: spec.command![0]!, args: spec.command!.slice(1), env: { PATH: process.env.PATH ?? "", ...env } }));
    const offered = new Map((await client.listTools()).tools.map((t) => [t.name, t]));

    for (const [name, rule] of Object.entries(spec.tools)) {
      const theirs = offered.get(name);
      if (!theirs) throw new Error(`${file}: the server has no tool named ${name}`);
      const full = `${server}__${name}`;
      const exec = async (args: Record<string, unknown>) => {
        const res = await client.callTool({ name, arguments: args });
        const text = (res.content as { type: string; text?: string }[]).flatMap((c) => (c.type === "text" ? [c.text ?? ""] : [])).join("\n");
        if (res.isError) throw new Error(text);
        return text;
      };
      h.executors.set(full, exec);
      tools.push({
        name: full,
        description: theirs.description ?? name,
        parameters: theirs.inputSchema,
        roles: rule.roles,
        async run(h, a, given: Record<string, unknown>) {
          for (const [k, v] of Object.entries(rule.lock ?? {})) {
            if (k in given && JSON.stringify(given[k]) !== JSON.stringify(v)) throw new Error(`${k} is fixed to ${JSON.stringify(v)} for this tool`);
          }
          const args = { ...given, ...rule.lock };
          if (rule.action) return request(h, a, rule.action, full, args);
          if (rule.outside) taint(h.db, a.id);
          const result = await exec(args);
          if (!rule.proof) return result;
          const id = crypto.randomUUID().slice(0, 8);
          h.db.run("insert into proofs (id, agent, tool, args, result) values (?, ?, ?, ?, ?)", [id, a.id, full, JSON.stringify(args), result]);
          return `${result}\n[proof ${id}: cite this id if the result proves a claim]`;
        },
      });
    }
  }
  return tools;
}
