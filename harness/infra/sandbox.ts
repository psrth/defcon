// Where target code runs. A sandbox holds a copy of the target and nothing else: no agent, no token,
// no way to reach the harness. The harness sends commands in and reads what comes out.
import { $ } from "bun";

export type Job = {
  id: string;
  // What the sandbox presents to the package proxy. It works there and nowhere else.
  proxyKey: string;
  // Read-only copies of what the worker may see: a path on this machine, and where it appears in the sandbox.
  targets: { from: string; to: string }[];
};

// Every adapter must give isolation at least as strong as gVisor, a network that reaches only
// the package proxy, and limits with cleanup.
export type Adapter = {
  capacity(): Promise<number>;
  start(job: Job): Promise<void>;
  // Runs one shell command in /work inside the sandbox and returns its output, ending with "[exit N]".
  exec(id: string, command: string): Promise<string>;
  status(id: string): Promise<"running" | "stopped">;
  stop(id: string): Promise<void>;
};

export type Ports = { proxy: number };

export async function gvisor(): Promise<boolean> {
  const out = await $`docker info --format ${"{{json .Runtimes}}"}`.nothrow().quiet();
  return out.exitCode === 0 && "runsc" in JSON.parse(out.text());
}

// The address the package proxy listens on, where a sandbox's relay can reach it. Never a public one.
export async function bindAddress(): Promise<string> {
  if (process.platform !== "linux") return "127.0.0.1";
  return (await $`docker network inspect bridge --format ${"{{(index .IPAM.Config 0).Gateway}}"}`.text()).trim();
}

// Starts a sandbox and, from inside it, tries to reach a forbidden address and to exceed its limits. Both must fail.
export async function selfTest(adapter: Adapter) {
  const id = `selftest-${crypto.randomUUID().slice(0, 8)}`;
  try {
    await adapter.start({ id, proxyKey: "selftest", targets: [] });
    const net = await adapter.exec(
      id,
      "curl --noproxy '*' -s -m 5 -o /dev/null http://1.1.1.1 && echo reached; curl -s -f -m 5 -o /dev/null https://example.com && echo reached; echo probed",
    );
    if (!net.includes("probed")) throw new Error(`the sandbox could not run a command: ${net.slice(0, 200)}`);
    if (net.includes("reached")) throw new Error("the sandbox reached a forbidden address");
    const hog = await adapter.exec(id, `bun -e "const a=[];for(let i=0;i<200;i++)a.push(new Uint8Array(64*2**20).fill(1));console.log('survived')"`);
    if (hog.includes("survived")) throw new Error("the sandbox exceeded its memory limit and was not stopped");
  } finally {
    await adapter.stop(id);
  }
}
