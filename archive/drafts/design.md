# defcon design

This document describes the core idea. File structure, credentials and the choice of agent framework will get their own documents in this folder.

Every example uses the same made-up company. It runs a service called `billing-api` on AWS and stores customer exports in a bucket called `customer-exports`.

## What defcon is

defcon is an open-source harness that looks for security problems in a company's own code, dependencies, cloud setup and logs. It investigates them with AI agents and proposes fixes. It runs continuously, and it can also be pointed at a single cloned repository with nothing else connected.

## The core idea: the assumption graph

The harness starts from one fixed claim: **the system is secure**. It then discovers what must be true for that claim to hold, and what must be true for each of those claims, down to claims that are specific enough to check.

Nobody writes these claims down. The harness finds them by reading the system. Real incidents usually come from an assumption that nobody had stated, so the harness has to discover assumptions and cannot wait for a person to list them.

Example, shortened:

```
The system is secure
└─ Customer data cannot be read by outsiders
   └─ The bucket customer-exports is readable only by the role billing-prod
      ├─ The bucket policy allows only billing-prod
      └─ Only the billing-api service can act as billing-prod
         ├─ The role's trust policy lists only the billing-api service
         └─ No other credential gives the same access as billing-prod
            └─ The ci-deploy key can only upload build artifacts      <- false
```

The last claim is false: the CI key has administrator access. Reading upward from it gives the attack path. Anyone who obtains the CI key can read customer exports.

It reads as a tree, and it is stored as a graph, because one claim can support several parents.

## What a claim records

| Field | Meaning |
|---|---|
| Claim | The statement, identified by its subject and its type |
| State | True, False or Unchecked |
| Risk | High, Medium or Low: how much is exposed if the claim is false |
| Valid until | A time limit, a change to something it depends on, or both |
| Depends on | The files, cloud resources and credentials the claim relies on |
| Method | The reusable check, such as a test or a query. Usually the adversarial pass, saved. |
| Evidence | What the last check found: the analytical pass and the adversarial pass |
| History | Past runs: date, which model, result |

Example:

```
Claim        The refund endpoint checks that the refund belongs to the caller
State        True
Risk         High (any customer could read any other customer's refunds)
Valid until  src/billing/refunds.ts changes, or 30 days
Depends on   src/billing/refunds.ts
Method       test: customer A requests customer B's refund, expects "denied"
Evidence     analytical: ownership check on line 42
             adversarial: as customer A, requested 40 of customer B's
             refunds on 14 Nov; all were denied
History      14 Nov, large model A, checked by large model B, True
```

## State and risk

**State** is the result of the last check.

- **True**: the analytical pass and the adversarial pass agree that it holds.
- **False**: shown to be false.
- **Unchecked**: never checked, out of date, or covered by the analytical pass only. The reason is recorded.

**Risk** is set for every claim, whatever its state, from what becomes reachable if the claim is false.

Both move upward:

- A parent is True only if every claim beneath it is True. It is False if any is False. Otherwise it is Unchecked.
- A parent shows the risk totals of everything beneath it that is False or Unchecked.

Example: the top claim might read "False: 2 high. Unchecked: 1 medium." The top claim is never simply "secure". It always shows what is false and what has not been checked.

Some claims cannot be checked any further, such as "AWS enforces bucket policies as written". These are **base assumptions**. They are listed with everything that depends on them.

## How the first run builds the graph

The first run is long and thorough. It does not assume the system is safe when defcon is switched on. It repeats these steps in waves until several waves add nothing new, or the budget is spent.

1. **Start from the fixed claim.** The graph has one node.
2. **Break a claim down.** Ask what must be true for it to hold.
3. **Explore the system and attach what is found.** Breaking claims down only gives general categories. The specific branches come from what exists: data stores, secrets, credentials, entry points and trust relationships. Each one produces claims from a fixed set of types, such as "readable only by", "accepted only by" and "stored only in".
   Example: the harness finds a key named `ci-deploy` in the CI settings. That produces the claim "the ci-deploy key can only upload build artifacts".
4. **Check each bottom claim with two passes.** See the next section.
5. **Look for gaps.** For each parent, ask how it could be false while every claim beneath it is true. Each answer becomes a new claim.
   Example: the parent is "only the billing-api service can act as billing-prod". The one claim beneath it says the trust policy is correct. The gap is that another credential with administrator access could act as any role. That adds "no other credential gives the same access as billing-prod".
6. **Work out what each claim protects.** This sets the risk. A claim that protects a great deal and rests on a single control is reported, even if nobody has broken it.
7. **Repeat with different models.** Different models find different branches. Paths toward the most valuable data are expanded first, and branches that were not expanded are recorded.

## Two passes for every claim

There is one swarm, and it checks each claim with two passes.

- **Analytical pass**: read the code and configuration, and reason about whether the claim holds.
- **Adversarial pass**: state what should be observable if the claim is true, then try to observe the opposite.

A claim is True only when both passes agree. If they disagree, the claim is False, and the analysis was wrong.

Example. The claim is "the search endpoint cannot be used for SQL injection".

```
Analytical   all 4 queries in search.ts use parameters, so input cannot
             change a query's structure
Adversarial  prediction: no injection input alters a query
             tried 500 inputs across 6 classes as a logged-in customer
             result: none succeeded
```

A second example, where the passes disagree: the configuration marks the admin API as internal-only, but a request from the public internet gets a response. A second route exposes it.

How the two passes work together:

- **The analytical pass aims the adversarial pass.** If the analysis finds one query built by joining strings, the inputs go there first.
- **The adversarial pass becomes the claim's method.** Once written, it is a reusable test, so later re-checks run as code without a model.
- **Starting position is a setting of the adversarial pass.** It can run as an anonymous internet user, as a newly signed-up customer, or as someone holding one internal credential.
- **It does not need a deployed system.** If the code can be started in a sandbox, the adversarial pass runs with only a cloned repository.

Limits:

- **Passing is not proof.** The evidence records what was tried, so a later run can extend it.
- **Some claims have no adversarial form**, such as base assumptions. Each claim type declares whether one exists. A claim without one rests on analysis alone and is marked as such.
- **Inputs are harmless.** They come from established test sets and only detect a flaw, for example through an error or a timing difference. Nothing modifies or deletes data.
- **A found credential is never used.**

## Keeping the graph current

Every bottom claim records what it depends on and how long its evidence is valid. Five things make claims Unchecked again:

- a dependency update
- a code change
- a change in cloud setup
- a suspicious event
- the passing of time

Only the claims that depend on a change are re-checked. That set is the change's blast radius.

Example: a pull request edits `src/billing/refunds.ts`. One claim depends on that file, so one claim is re-checked. Separately, "no suspicious activity in the last 20 minutes" expires every 20 minutes and a routine re-checks it.

Re-checks use the cheapest tier that can settle them: code first, then a small model, then a large model. A separate run with a different model checks the evidence before a claim is marked False.

## What needs to be connected

Nothing is required beyond a model API key. More connections allow more claims to be checked.

| Setup | What it allows |
|---|---|
| A cloned repository | The graph is built from code, configuration and git history. The analytical pass runs on every claim. The adversarial pass runs where the code can be started in a sandbox. |
| Plus a running target | The adversarial pass against a running system you own, limited by a scope file. Staging by default. |
| Plus connectors (code host, cloud, logs, notifications) | Live settings are checked, changes trigger re-checks, and findings reach people. |

Example: with only the repository, the CI key's permissions are not visible and that claim is Unchecked. With the cloud account connected, the harness reads the permissions and the claim becomes False.

## Actions

Each kind of action has a tier, set in configuration for each tool and target.

- **Free**: an agent may do it at any time, such as commenting on a pull request.
- **Needs approval**: a person approves each use, such as revoking a key.
- **Never allowed**: such as deleting a resource.

Every kind of action starts in **shadow mode**. The harness records what it would have done and does not do it. A person promotes one kind of action at a time, from shadow mode to approval to automatic, based on how often the team agreed with the record.

## Rules enforced outside the agents

Ordinary code enforces these, so an agent cannot switch them off.

- **Scope**: the network and every tool refuse targets that are not in the scope file.
- **Credentials**: agents never hold them. A broker makes authenticated calls on their behalf.
- **Identity and trace**: the harness gives each run its own identity and records every step.
- **Outside text is data**: logs, pull request descriptions and package files may contain instructions written by an attacker. Agents that read them can only return structured results.

## What people do

People do not write claims. They read the graph and correct it: mark a branch as not applicable, answer a question from an agent, or say that one data store matters more than the harness guessed. They approve actions and promote kinds of action out of shadow mode. Every correction has a named person behind it.

## How it is measured

- **Discovery**: a test system is built with hidden flaws modelled on real incidents. The measure is how many the harness finds without being told.
- **Monitoring**: each kind of change is tested on a set that mixes real problems with harmless cases, so misses and false alarms are both counted.
- **Controls**: text planted in logs and pull requests, targets outside the scope file, and attempts to skip approval.

To measure the harness and not the model, the model is held fixed while two versions of the harness are compared.
