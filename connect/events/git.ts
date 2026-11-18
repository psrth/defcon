// An event stream: new commits on the branch each target follows. It needs nothing but the cloned repo.
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { $ } from "bun";
import type { Stream } from "../../harness/core/events.ts";

const stream: Stream = {
  every: 60,
  async poll(h) {
    const events = [];
    for (const entry of await readdir(h.targets, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      // A target's own git hooks never run.
      const git = (...args: string[]) => $`git -C ${join(h.targets, entry.name)} -c core.hooksPath=/dev/null ${args}`.quiet().nothrow();
      const before = (await git("rev-parse", "HEAD")).text().trim();
      if ((await git("pull", "--ff-only", "--quiet")).exitCode) continue; // not a repo, no remote, or cannot fast-forward
      const after = (await git("rev-parse", "HEAD")).text().trim();
      if (before === after) continue;
      const files = (await git("diff", "--name-only", before, after)).text().trim().split("\n");
      events.push({
        what: `push to ${entry.name}: ${files.length} files changed`,
        // The filter: these paths are what the change touched. Claims that depend on them go out of date.
        paths: files.map((f) => `${entry.name}/${f}`),
        change: (await git("log", "--stat", "--patch", `${before}..${after}`)).text(),
      });
    }
    return events;
  },
};
export default stream;
