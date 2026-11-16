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

    engine/            decides what work to do
      discover.ts      the waves: break down, explore, attach, gap pass
      analytical.ts    the analytical pass: the job and how its result is recorded
      adversarial.ts   the adversarial pass, given to a different worker and model
      tiers.ts         code first, then small model, then large model

    leader/            everything durable and everything privileged
      queue.ts         jobs, leases on claims, schedules and budgets
      gateway.ts       model gateway: adds provider keys, enforces budgets
      trace.ts         records every model call and tool call of a run
      models.ts        providers, and which model each stage uses
      broker/          credentials: model keys, GitHub tokens, AWS roles
      tools/           the MCP server that workers call
        server.ts
        policy.ts      scope check, action tiers, approvals, shadow mode
        graph.ts       read claims, take a lease, submit evidence
        read/          tools that only read
        probe/         tools that test a running target
        act/           tools that change something

    worker/            runs inside a sandbox: one agent on one job
      main.ts          starts the agent loop for the job it was given
      local/           tools that run inside the sandbox: read files, run
                       code, start the application under test

    sandbox/           launches workers: Docker locally, Fargate when deployed
    connectors/        local directory, GitHub, AWS, logs, notifications
    checks/            wrappers around scanners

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

## Leader and workers

defcon runs as a swarm: one leader and many workers.

- **The leader** owns everything durable and everything privileged: the graph database, the job queue, the credential broker, the tool server and a model gateway.
- **A worker** is one sandbox running one agent on one job, such as "run the analytical pass on this claim". It holds nothing durable.

A worker's network is closed except for two leader endpoints:

- **The model gateway.** The worker sends model calls here, and the leader adds the provider key. Keys never enter a sandbox, and budgets are enforced in one place.
- **The tool server.** Every read or write of the graph, and every privileged action, is a call to the leader.

Local work happens inside the sandbox: reading files, running code, and starting the application under test. A worker holds one short-lived token that works only for its own run against those two endpoints.

Example: a worker is given the claim "the refund endpoint checks that the refund belongs to the caller". It takes a lease on that claim through the tool server, starts `billing-api` inside its own sandbox, sends its test requests there, and submits the evidence through the tool server. The leader writes the result to the graph. The sandbox is then deleted.

What this gives:

- **Workers coordinate through the graph, not with each other.** A lease on a claim stops two workers doing the same work.
- **The trace can be trusted.** The leader records every model call and every privileged tool call itself, so the trace does not depend on a worker's own account.
- **The adversarial pass is contained.** The application under test runs inside the worker's sandbox, so test inputs cannot reach anything else.
- **Only the leader writes to the database**, so SQLite is enough.

Local mode is the same design on one machine: the leader is a process, and the workers are Docker containers.

## What each part is for

- **`graph/` knows nothing about agents.** It holds data and rules only, so it can be tested without a model.
  Example: given a change to `src/billing/refunds.ts`, `invalidate.ts` returns the claims that depend on that file.
- **`engine/` decides what work to do.** It runs the discovery waves, creates the jobs for the two passes, and picks the cheapest tier that can settle a re-check.
- **`leader/tools/policy.ts` is the single place where limits are enforced.** Every tool call from a worker passes through it.
  Example: a worker asks to revoke a key. `policy.ts` finds that the action needs approval and blocks the call. In shadow mode it records the request and blocks it.
- **`leader/broker/` is the only code that touches credentials.** Workers never hold them.
- **`worker/` is the only code that runs inside a sandbox.** It contains the agent loop and the local tools.
- **`skills/` and `claims/` are content.** A fork edits these without touching `src/`.

Test inputs come from two places. `claims/inputs/` holds established baseline sets for generic classes such as SQL injection. For anything specific to an application, the agent writes the inputs during the analytical pass, and they are saved as the claim's method.

There is no `routines/` folder. Expiry and invalidation live on the claims, so the only schedule left is for the discovery waves, and that is set in `defcon.yaml`.

## Runtime data

Runtime data belongs to the leader. Workers have no data folder. In local mode the leader keeps it in `.defcon/` at the root of the repository being worked in, and it is not committed. When deployed, it is the leader's disk plus S3.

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
| Model calls from workers | Pi's `streamProxy`, pointed at the leader's model gateway | Decided |
| Tests | Bun's test runner, for three rules only: approval cannot be skipped, out-of-scope targets are refused, and state moves upward correctly | Decided |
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
- What workers run on when deployed, and how many run at once.
- How a worker starts an arbitrary application for the adversarial pass.
- Which models are used at launch, per stage, and what happens when a model refuses adversarial work.
- A monthly cost target, which decides how wide the swarm runs.

The eval test systems stay in this repository. Their fake secrets are created by the eval setup script when it runs, so none are committed.
