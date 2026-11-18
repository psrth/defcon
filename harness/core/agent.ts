// The program every agent runs. A worker runs it inside a sandbox. It talks only to the harness.
import { connect } from "node:net";

const { HARNESS_URL, SELFTEST } = process.env;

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
