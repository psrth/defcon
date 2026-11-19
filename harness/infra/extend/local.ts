// The adapter defcon ships: Docker on this machine, with gVisor as the runtime.
import { $ } from "bun";
import type { Adapter, Ports } from "../sandbox.ts";

const NET = "defcon-sandbox";
const RELAY = "defcon-relay";
const IMAGE = "defcon-worker";
const root = new URL("../../..", import.meta.url).pathname;
const LIMIT = 40_000;

export default function local(opts: { max_agents: number; ports: Ports }): Adapter {
  // The sandbox network is internal: it reaches nothing. One relay container sits on it and forwards
  // a single port to the harness's package proxy. The harness's own API is not reachable from a sandbox at all.
  const relay = (async () => {
    await $`docker build -q -t ${IMAGE} ${root}harness/infra`.quiet();
    await $`docker ps -aq --filter label=defcon | xargs -r docker rm -f`.quiet().nothrow();
    if ((await $`docker network inspect ${NET}`.quiet().nothrow()).exitCode) await $`docker network create --internal ${NET}`.quiet();
    await $`docker run -d --name ${RELAY} --label defcon=relay --restart unless-stopped --add-host host.docker.internal:host-gateway ${IMAGE} socat TCP-LISTEN:7001,fork,reuseaddr TCP:host.docker.internal:${opts.ports.proxy}`.quiet();
    await $`docker network connect ${NET} ${RELAY}`.quiet();
    // Docker's name lookup does not work inside gVisor, so sandboxes get the relay's address.
    return (await $`docker inspect ${RELAY} --format ${`{{(index .NetworkSettings.Networks "${NET}").IPAddress}}`}`.text()).trim();
  })();

  return {
    async capacity() {
      await relay;
      const running = (await $`docker ps -q --filter label=defcon=worker`.text()).split("\n").filter(Boolean).length;
      return opts.max_agents - running;
    },
    async start(job) {
      const proxy = `http://${job.proxyKey}:x@${await relay}:7001`;
      // Requests to the sandbox's own loopback must not go to the proxy: that is where a worker runs the target.
      const env = { HTTP_PROXY: proxy, HTTPS_PROXY: proxy, http_proxy: proxy, https_proxy: proxy, NO_PROXY: "localhost,127.0.0.1,::1", no_proxy: "localhost,127.0.0.1,::1" };
      const args = [
        ...Object.entries(env).flatMap(([k, v]) => ["-e", `${k}=${v}`]),
        ...job.targets.flatMap((t) => ["-v", `${t.from}:${t.to}:ro`]),
      ];
      // gVisor's own processes count toward the process limit, so it cannot be set very low.
      await $`docker run -d --rm --runtime=runsc --network ${NET} --name defcon-${job.id} --label defcon=worker --memory 2g --cpus 2 --pids-limit 512 ${args} ${IMAGE} sleep infinity`.quiet();
    },
    async exec(id, command) {
      const proc = Bun.spawn(["docker", "exec", "-w", "/work", `defcon-${id}`, "sh", "-c", command], { stdout: "pipe", stderr: "pipe", timeout: 10 * 60_000 });
      const [out, err, code] = await Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text(), proc.exited]);
      const all = `${out}${err}`;
      return `${all.length > LIMIT ? `[cut: first ${all.length - LIMIT} characters]\n${all.slice(-LIMIT)}` : all}\n[exit ${code}]`;
    },
    async status(id) {
      const out = await $`docker inspect defcon-${id} --format ${"{{.State.Running}}"}`.quiet().nothrow();
      return out.text().trim() === "true" ? "running" : "stopped";
    },
    async stop(id) {
      await $`docker rm -f defcon-${id}`.quiet().nothrow();
    },
  };
}
