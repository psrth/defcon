# defcon file structure and stack

This document records where things live and what defcon is built with. The design itself is in [design.md](design.md).

For now, everything lives in this one repository: code, content, eval test systems, test input sets and research. Parts can move out later if they grow.

## Layout

```
defcon/
  README.md
  defcon.yaml          example config: scope, action tiers, models, budgets, schedules
  package.json
  .gitignore           ignores .defcon/ and node_modules/
  .defcon/             runtime data, not committed (see below)

  docs/
    design.md          the core idea
    structure.md       this file
    research/          the landscape report and research notes

  src/
    cli.ts             commands: audit, connect, serve, graph, eval
    config/            loads defcon.yaml and validates it

    graph/             the assumption graph
      schema.sql       claims, links, evidence, runs, dependencies
      store.ts         read and write claims; claim identifiers
      state.ts         state and risk, and how they move upward
      invalidate.ts    a change or an expiry -> the claims to re-check
      export.ts        tree view as JSON or HTML

    engine/            builds the graph and keeps it current
      discover.ts      the waves: break down, explore, attach, gap pass
      analytical.ts    the analytical pass
      adversarial.ts   the adversarial pass, run separately with a different model
      tiers.ts         code first, then small model, then large model
      queue.ts         jobs, schedules and budgets

    agent/             one agent run
      runner.ts        starts a run, gives it an identity and limits
      models.ts        providers, and which model each stage uses
      trace.ts         records every step of a run

    tools/             the MCP server that agents call
      server.ts
      policy.ts        scope check, action tiers, approvals, shadow mode
      read/            tools that only read
      probe/           tools that test a running target
      act/             tools that change something

    broker/            credentials: model keys, GitHub tokens, AWS roles
    connectors/        local directory, GitHub, AWS, logs, notifications
    checks/            wrappers around scanners
    sandbox/           Docker locally, Fargate when deployed

  skills/              markdown: how to do each kind of work
  claims/
    types.yaml         claim types, default expiry, whether an adversarial pass exists
    positions.yaml     starting positions for the adversarial pass
    inputs/            test input sets, such as injection inputs
  evals/
    systems/           test systems with planted flaws
    controls/          tests of defcon's own limits
  infra/               optional deployment
```

## What each part is for

- **`graph/` knows nothing about agents.** It holds data and rules only, so it can be tested without a model.
  Example: given a change to `src/billing/refunds.ts`, `invalidate.ts` returns the claims that depend on that file.
- **`engine/` decides what work to do.** It runs the discovery waves and the two passes, and picks the cheapest tier that can settle a re-check.
- **`agent/` runs one agent.** It wraps the agent loop, sets the model for the stage, enforces turn and cost limits, and writes the trace.
- **`tools/policy.ts` is the single place where limits are enforced.** Every tool call passes through it.
  Example: an agent asks to revoke a key. `policy.ts` finds that the action needs approval and blocks the call. In shadow mode it records the request and blocks it.
- **`broker/` is the only code that touches credentials.** Agents and sandboxes never hold them.
- **`skills/` and `claims/` are content.** A fork edits these without touching `src/`.

There is no `routines/` folder. Expiry and invalidation live on the claims, so the only schedule left is for the discovery waves, and that is set in `defcon.yaml`.

## Runtime data

Runtime data goes in `.defcon/` at the root of the repository being worked in. It is not committed.

```
.defcon/
  defcon.db            the graph, the queue and run history (SQLite)
  evidence/            what each pass found
  traces/              one trace per run
  methods/             saved adversarial passes, one per claim
```

Example: after `defcon audit ./billing-api`, the graph for that audit is in `./billing-api/.defcon/defcon.db`.

## Stack

| Layer | Choice | Status |
|---|---|---|
| Language and runtime | TypeScript on Bun | Decided |
| Storage | SQLite through Bun's built-in driver | Decided |
| Backup when deployed | Litestream to S3; evidence in S3 with versioning and object lock | Decided |
| Agent loop | `@earendil-works/pi-agent-core` and `@earendil-works/pi-ai`, pinned to 1.5.2 | Decided |
| Tool layer | An MCP server, with `@earendil-works/pi-mcp` as the client | Decided |
| Model providers | Several, through `pi-ai`, with a model set per stage | Decided |
| Config | YAML, validated with zod | Proposed |
| Sandboxes | Docker locally; Fargate or short-lived EC2 when deployed | Proposed |
| Traces | One per run, in OpenTelemetry format | Proposed |
| GitHub access | A GitHub App through Octokit | Proposed |
| AWS access | AWS SDK v3, with a role assumed per run | Proposed |
| Scanners | Run as separate programs: gitleaks, OSV-Scanner, zizmor, Prowler | Proposed |
| Tests | Bun's test runner, beside the code in `graph/`, `tools/` and `broker/` | Proposed |
| Infrastructure as code | Alchemy | Open; its AWS coverage is unverified |
| Graph viewer | A static HTML export | Proposed |

Notes on the agent loop:

- The packages load under Bun 1.4.2 and expose the hooks we need. A full run with a model has not been tested yet.
- Install scripts stay disabled. The packages work without them.
- defcon uses the small core package, not Pi's full coding agent. The coding agent loads instruction files from the working folder, and in an audit that folder belongs to the target.

## Still open

- Which existing tools drive the adversarial pass against a running target.
- Which notification channel comes first.
- Infrastructure as code.
- Whether the eval test systems stay in this repository. They contain planted flaws and fake secrets, so GitHub's scanners may flag it.
