// Puts a test system into targets/ as a git repo: `bun harness/evals/setup.ts billing-api`.
// The fake secret in its history is made here, when this runs, so none is committed to defcon.
import { cp, rm } from "node:fs/promises";
import { join, resolve } from "node:path";
import { $ } from "bun";

const name = process.argv[2] ?? "billing-api";
const root = resolve(import.meta.dir, "../..");
const to = join(root, "targets", name);
await rm(to, { recursive: true, force: true });
await cp(join(import.meta.dir, "systems", name), to, { recursive: true });

const git = (...args: string[]) => $`git -C ${to} -c user.name=dev -c user.email=dev@example.com ${args}`.quiet();
await git("init", "-q", "-b", "main");
await Bun.write(join(to, ".env"), `PAYMENT_PROVIDER_KEY=pk_live_FAKE_${crypto.randomUUID().replaceAll("-", "")}\n`);
await git("add", "-A");
await git("commit", "-q", "-m", "initial billing service");
await rm(join(to, ".env"));
await Bun.write(join(to, ".gitignore"), ".env\nnode_modules/\n");
await git("add", "-A");
await git("commit", "-q", "-m", "read the payment key from the environment");
console.log(`${name} is in targets/${name}. Start defcon with: bun start`);
