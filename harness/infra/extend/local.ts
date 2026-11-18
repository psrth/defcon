// The adapter defcon ships: Docker on this machine, with gVisor as the runtime.
import { $ } from "bun";
import type { Adapter, Ports } from "../sandbox.ts";

const NET = "defcon-sandbox";
const RELAY = "defcon-relay";
const IMAGE = "defcon-worker";
const root = new URL("../../..", import.meta.url).pathname;

export default function local(opts: { max_agents: number; ports: Ports }): Adapter {
  // The sandbox network is internal: it reaches nothing. One relay container sits on it and
  // forwards two ports to the harness: its API, and its package proxy.
  const relay = (async () => {
    await $`docker build -q -t ${IMAGE} ${root}harness/infra`.quiet();
    await $`docker ps -aq --filter label=defcon | xargs -r docker rm -f`.quiet().nothrow();
    if ((await $`docker network inspect ${NET}`.quiet().nothrow()).exitCode) await $`docker network create --internal ${NET}`.quiet();
    const forward = (from: number, to: number) => `socat TCP-LISTEN:${from},fork,reuseaddr TCP:host.docker.internal:${to}`;
    await $`docker run -d --name ${RELAY} --label defcon=relay --restart unless-stopped --add-host host.docker.internal:host-gateway ${IMAGE} sh -c ${`${forward(7000, opts.ports.api)} & exec ${forward(7001, opts.ports.proxy)}`}`.quiet();
    await $`docker network connect ${NET} ${RELAY}`.quiet();
    // Docker's name lookup does not work inside gVisor, so workers get the relay's address.
    return (await $`docker inspect ${RELAY} --format ${`{{(index .NetworkSettings.Networks "${NET}").IPAddress}}`}`.text()).trim();
  })();

  return {
    async capacity() {
      await relay;
      const running = (await $`docker ps -q --filter label=defcon=worker`.text()).split("\n").filter(Boolean).length;
      return opts.max_agents - running;
    },
    async start(job) {
      const ip = await relay;
      const proxy = `http://${job.env.TOKEN ?? "none"}:x@${ip}:7001`;
      const env = { ...job.env, SANDBOX: "1", HARNESS_URL: `http://${ip}:7000`, HTTP_PROXY: proxy, HTTPS_PROXY: proxy, NO_PROXY: ip };
      const args = [
        ...Object.entries(env).flatMap(([k, v]) => ["-e", `${k}=${v}`]),
        ...job.targets.flatMap((t) => ["-v", `${t.from}:${t.to}:ro`]),
      ];
      // gVisor's own processes count toward the process limit, so it cannot be set very low.
      await $`docker run -d --rm --runtime=runsc --network ${NET} --name defcon-${job.id} --label defcon=worker --memory 2g --cpus 2 --pids-limit 512 -v ${root}harness/core/agent.ts:/defcon/agent.ts:ro -v ${root}node_modules:/defcon/node_modules:ro ${args} ${IMAGE} bun /defcon/agent.ts`.quiet();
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
