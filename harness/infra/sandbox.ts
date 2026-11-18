// Where workers run. An adapter starts a worker somewhere; the harness tests it before using it.
import { $ } from "bun";

export type Job = {
  id: string;
  env: Record<string, string>;
  // Read-only copies of what the worker may see: a path on this machine, and where it appears in the sandbox.
  targets: { from: string; to: string }[];
};

// Every adapter must give a worker isolation at least as strong as gVisor,
// a network that reaches only the harness, and limits with cleanup.
export type Adapter = {
  capacity(): Promise<number>;
  start(job: Job): Promise<void>;
  status(id: string): Promise<"running" | "stopped">;
  stop(id: string): Promise<void>;
};

export type Ports = { api: number; proxy: number };

export async function gvisor(): Promise<boolean> {
  const out = await $`docker info --format ${"{{json .Runtimes}}"}`.nothrow().quiet();
  return out.exitCode === 0 && "runsc" in JSON.parse(out.text());
}

// The address the harness listens on for workers. Never a public one.
export async function bindAddress(): Promise<string> {
  if (process.platform !== "linux") return "127.0.0.1";
  return (await $`docker network inspect bridge --format ${"{{(index .IPAM.Config 0).Gateway}}"}`.text()).trim();
}

const reports = new Map<string, Set<string>>();
export const report = (id: string, what: string) => reports.get(id)?.add(what);

// Starts a harmless worker that tries to reach a forbidden address and to exceed its limits. Both must fail.
export async function selfTest(adapter: Adapter) {
  const id = `selftest-${crypto.randomUUID().slice(0, 8)}`;
  const got = new Set<string>();
  reports.set(id, got);
  try {
    await adapter.start({ id, env: { SELFTEST: id }, targets: [] });
    for (let i = 0; i < 120 && (await adapter.status(id)) === "running"; i++) await Bun.sleep(500);
    const stopped = (await adapter.status(id)) === "stopped";
    if (!got.has("blocked")) throw new Error("the worker did not report that the forbidden address was blocked");
    if (got.has("reached")) throw new Error("the worker reached a forbidden address");
    if (got.has("survived") || !stopped) throw new Error("the worker exceeded its memory limit and was not stopped");
  } finally {
    reports.delete(id);
    await adapter.stop(id);
  }
}
