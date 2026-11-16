# AI-native application security: how the agentic find / validate / fix products are designed (as of 12 November 2026)

Reading notes for the report writer:
- One section per product, then independent evaluations, then a cross-cutting section.
- "(vendor claim)" marks numbers that come only from the vendor. "(snippet only)" marks facts I saw only in a search-result summary and did not open the primary page for; treat those as lower confidence.
- "2025 material" marks sources that may be superseded.
- Where a key question is not listed for a product, it is in that product's Gaps as "not found".

---

## 1. Cognition: Devin Security (Security Swarm, July 2026; Devin Security 2.0, October 2026)

### Takeaway
The most explicitly documented "agentic MapReduce" design in the set: a living threat model drives a map → batch/investigate → reduce → sandbox-validate pipeline, and every fix runs in its own VM that reproduces the bug, patches it, reruns the reproduction plus the existing tests, and opens a PR. It is positioned as additive to existing scanners (it ingests and re-triages their findings), not a replacement.

### Cited Findings
- Pipeline on the product page has five stages: (1) threat modelling and "matcher creation", (2) investigation, where an orchestrator launches parallel child agents, one per batch, (3) aggregation and triage, where one agent dedupes, attaches likely owners, composes cross-file attack chains and assigns priority, (4) optional runtime validation in an isolated machine, (5) optional report from customisable templates — [devin.ai/security](https://devin.ai/security)
- The 2.0 post names the scan design "Agentic MapReduce" with four stages: Map (map the repo for routes, authorization boundaries, data-access patterns against the threat model), Batch and investigate (parallel), Reduce (aggregate, check candidates, dedupe, connect findings into attack paths), Validate (test higher-priority findings in a sandbox against a running instance) — [Devin Security 2.0](https://devin.ai/blog/devin-security-2)
- Scaling vocabulary on the product page: "dynamic repo slicing, cost-aware batching, completion management, and reducer-based dedupe and prioritization"; follow-up scans are incremental and examine only changed code — [devin.ai/security](https://devin.ai/security)
- Threat model is a "living document, improved with every scan" recording services, hosts, network policies, security groups, deployment, inter-service communication, data flows and trust boundaries. Part is derived from code and infrastructure definitions; facts the code cannot show (region, whether an internal tool is internet-reachable) are supplied by the customer team. It also records unused code — [Devin Security 2.0](https://devin.ai/blog/devin-security-2); [Cognition blog](https://cognition.com/blog/devin-security)
- Candidates must pass a "strict reachability-and-impact check" before being flagged. Prioritisation asks two questions: exploitability (reachable from untrusted input, across which trust boundary, under what auth/config/user-interaction conditions, live or dead code) and business impact (cross-user data reads, escalation to org admin, unpaid product use) — [devin.ai/security](https://devin.ai/security); [Devin Security 2.0](https://devin.ai/blog/devin-security-2)
- Verdict states from runtime validation: confirmed, false positive, or flagged for human review, with logs and screenshots attached. The 2.0 post adds that Devin records what it attempted and observed "including inconclusive results" — [devin.ai/security](https://devin.ai/security); [Devin Security 2.0](https://devin.ai/blog/devin-security-2)
- Fix loop: findings assigned singly or in bulk, findings sharing a fix are grouped, each gets a session with a dedicated VM that runs real services, reproduces the issue, implements a targeted fix, runs the reproduction test and the existing tests, and opens a PR containing investigation and test results. Findings stay open until the PR merges and Devin confirms the attack path is addressed; the next scan checks the fix — [Devin Security 2.0](https://devin.ai/blog/devin-security-2); [devin.ai/security](https://devin.ai/security)
- Four remediation paths, not one: relabel with evidence (human approval required, original CVSS preserved, CISA KEV entries never relabelled), mitigate in infrastructure (WAF rule, security-group change, remove public access; the flaw stays open), fix the flaw, or refactor the vulnerability class (centralise authorization checks, parameterise queries) — [Cognition blog](https://cognition.com/blog/devin-security)
- Bring-your-own-scanner: named integrations are SonarQube, Snyk, Wiz, Socket, GitHub Advanced Security, Zafran, ArmorCode; custom scanners come in through "scan profiles (prompting and API integration)". 2.0 also imports bug-bounty reports, backlogs, report files and CSV, keeps original identifiers and links, re-triages in parallel sessions against current code (duplicate? still present? already mitigated?), attaches evidence to each priority change, and syncs dismiss/reopen decisions back to the source tool — [devin.ai/security](https://devin.ai/security); [Devin Security 2.0](https://devin.ai/blog/devin-security-2)
- Compliance output: per relabelled finding it records reasoning across reachability, authentication, data and trust boundaries, plus validation results; export to POA&M / GRC after human approval — [Devin Security 2.0](https://devin.ai/blog/devin-security-2)
- Models: "model-neutral", routed for cost-performance; a "Deep" mode adds frontier cyber models including Claude Mythos, available through Devin without a separate model contract — [devin.ai/security](https://devin.ai/security); [Devin Security 2.0](https://devin.ai/blog/devin-security-2)
- Per-PR surface: Devin Review "flags security issues with every diff" — [devin.ai/security](https://devin.ai/security)
- Published results: Itaú Unibanco "~70% of vulnerabilities are resolved automatically" when SonarQube, Fortify or Veracode flags an issue (vendor claim, customer story). No detection benchmark is published on the product pages — [devin.ai/security](https://devin.ai/security)
- Secondary coverage reports an internal Cognition cyber benchmark where Mythos 5.2 scored 73.5 versus 56.9 for 5.1 and 32.7 for Opus 5.5; another outlet says the launch materials do not name the Mythos version. Conflicting, unverified — [Hermes](https://hermes-ai.net/news/cognition-puts-anthropic-s-restricted-mythos-5-2-inside-devin-security/); contradicted by [Magica](https://magica.com/news/cognition-devin-security-2-frontier-scans-remediation)
- Pricing: no price list; a "$100M+" credits programme for enterprise scans with frontier cyber models, terms set by Cognition — [devin.ai/security](https://devin.ai/security)
- The 2.0 post itself warns that model severity judgements need checking, citing Anthropic's Glasswing figures (90.6% of 1,752 high/critical findings valid, only 62.4% confirmed high/critical): "Finding a real bug and assigning the right severity are separate judgments" — [Devin Security 2.0](https://devin.ai/blog/devin-security-2)

### Inferences
- "Matcher creation" in stage 1 suggests the threat model is compiled into cheap selectors (grep/AST-style signals) that pick which code slices get an expensive agent, i.e. a deterministic or cheap-model prefilter in front of the investigators. The page does not spell this out.
- Separating "valid" from "severity" as two judgements, each with evidence, and never overwriting the upstream CVSS, is a design choice worth copying directly.
- The "interim mitigation" path (WAF / security group) is unusual among code-focused tools and needs infrastructure write access, which raises the blast radius of the agent.

### Gaps
- No published precision/recall, false-positive rate or CVE list for Devin Security.
- Scheduling triggers (cron, continuous) are not described beyond "incremental scans" and per-diff review.
- Auto-merge: not found; everything described ends at a PR for review.
- Per-repo memory / learned suppressions beyond the threat model and scan profiles: not found.

---

## 2. Anthropic: /security-review action, Claude Code Security → Claude Security, and Project Glasswing

### Takeaway
Anthropic ships three layers: an open-source, diff-scoped PR reviewer (prompt + a false-positive filter pass), a hosted product (Claude Security) that by October 2026 does a baseline scan and then risk-timed recurring scans against an editable per-project threat model with automatic fix tracking and reopen-on-regression, and a research programme (Glasswing) whose published triage numbers are the best public data on how often model findings and model severities survive human reproduction.

### Cited Findings
**Open-source PR action (2025 material, still published)**
- Stages: PR diff analysis → contextual review → finding generation with severity and remediation guidance → false-positive filtering → inline PR comments. Files: `github_action_audit.py`, `prompts.py`, `findings_filter.py`, `claude_api_client.py` (used for the filtering call), plus an `evals/` directory for running on arbitrary PRs — [README](https://cdn.jsdelivr.net/gh/anthropics/claude-code-security-review@main/README.md); [repo](https://github.com/anthropics/claude-code-security-review)
- Categories excluded by default as noise: denial of service, rate limiting, memory/CPU exhaustion, generic input validation without proven impact, open redirects — [README](https://cdn.jsdelivr.net/gh/anthropics/claude-code-security-review@main/README.md)
- Customisation is two plain-text files: `custom-security-scan-instructions` (appended to the audit prompt) and `false-positive-filtering-instructions`; plus `exclude-directories`. The `/security-review` slash command is customised by copying `security-review.md` into `.claude/commands/` — [README](https://cdn.jsdelivr.net/gh/anthropics/claude-code-security-review@main/README.md)
- Defaults: model `claude-opus-4-1-20250805` (stale default), 20-minute timeout, runs once per PR unless `run-every-commit` is set, which "May increase false positives on PRs with many commits" — [README](https://cdn.jsdelivr.net/gh/anthropics/claude-code-security-review@main/README.md)
- Explicit warning: "This action is not hardened against prompt injection attacks and should only be used to review trusted PRs"; recommends requiring approval for external contributors — [README](https://cdn.jsdelivr.net/gh/anthropics/claude-code-security-review@main/README.md)
- The slash-command prompt instructs: focus on HIGH and MEDIUM only, "Better to miss some theoretical issues than flood the report with false positives" (snippet only) — [repo](https://github.com/anthropics/claude-code-security-review)

**Claude Code Security / Claude Security (hosted)**
- Launched 20 February 2026 as a limited research preview; traces data flows across files; each finding goes through an adversarial verification pass before it is shown; a recommended patch is attached; "Nothing is applied without human approval" — [Help Net Security, Feb 2026](https://www.helpnetsecurity.com/2026/02/23/anthropic-claude-code-security-scan/)
- Findings carry severity and confidence ratings (snippet only) — [The Hacker News](https://thehackernews.com/2026/02/anthropic-launches-claude-code-security.html)
- Renamed Claude Security, public beta for Claude Enterprise on 30 April 2026 with Opus 4.7; scan a full repo or scope to a directory/branch (snippet only) — [Help Net Security, May 2026](https://www.helpnetsecurity.com/2026/05/04/anthropic-claude-security-public-beta/)
- October 2026 update: a project holds multiple repositories (so cross-service issues can be found); per repo you pick branch and scope; a baseline scan is followed by recurring scans of changes "timed by risk and complexity"; a generated threat model is reviewable and editable and later scans use it to decide what to flag and to account for existing controls; each project has a knowledge base for deployment facts, security policies and onboarding info — [Help Net Security, Oct 2026](https://helpnetsecurity.com/2026/10/22/claude-security-continuous-scanning-update)
- Fix tracking: open findings are checked against code changes and marked fixed when a patch lands "whether made in Claude Code or another way"; if the issue is detected again the finding is reopened — [Help Net Security, Oct 2026](https://helpnetsecurity.com/2026/10/22/claude-security-continuous-scanning-update)
- Findings include severity assessed against the project threat model, an explanation of how an attacker reaches the code, and optionally an attack-path diagram. Integration surface: API (projects, repos, findings, resolve/reopen), webhooks for new findings, an MCP connector, RBAC — [Help Net Security, Oct 2026](https://helpnetsecurity.com/2026/10/22/claude-security-continuous-scanning-update)
- Runs on the full model family including Claude Mythos without Cyber Verification Program access — [Help Net Security, Oct 2026](https://helpnetsecurity.com/2026/10/22/claude-security-continuous-scanning-update)
- Criticism: scan coverage share, scan duration and false-positive rates are not published (snippet only, secondary source) — [aicodex](https://www.aicodex.to/articles/claude-security)

**Project Glasswing (Mythos Preview on open source), update dated 22 May 2026**
- Triage pipeline before disclosure: reproduce the issue and re-assess severity (Anthropic or one of six external firms) → check for an existing fix → write a detailed maintainer report; unvetted direct disclosure only on maintainer request — [Anthropic](https://www.anthropic.com/research/glasswing-initial-update)
- Numbers: 23,019 estimated findings across 1,000+ projects, 6,202 model-rated high/critical; of 1,752 assessed, 1,587 (90.6%) were valid and 1,094 (62.4%) confirmed high/critical; 530 high/critical disclosed, 75 patched, 65 with advisories; about two weeks average patch time — [Anthropic](https://www.anthropic.com/research/glasswing-initial-update)
- Anthropic's stated lesson: the bottleneck is "the human capacity to triage, report, and design and deploy patches"; several maintainers are "severely capacity constrained" and asked for slower disclosure — [Anthropic](https://www.anthropic.com/research/glasswing-initial-update)

### Inferences
- The open-source action is the minimal viable PR reviewer: one generation pass, one filter pass, a hard-coded "do not report" list, two text files for org customisation. Its prompt-injection warning applies to any harness that reads attacker-controlled diffs.
- Claude Security's "mark fixed when the patch lands by any route, reopen if it comes back" is state reconciliation against the code, not against the PR the tool opened. That is the right model for an always-on harness.
- The Glasswing numbers give a usable prior: about 1 in 10 model high/critical findings is not a real bug, and about 4 in 10 are mis-rated on severity, even with a frontier model.

### Gaps
- Internal stages of Claude Security's verification (how many passes, whether anything is executed) are not published; no verdict-state vocabulary found.
- No published false-positive rate for the action or the hosted product.
- Bring-your-own-scanner ingestion for Claude Security: not found.
- Pricing unit for Claude Security: not found (Enterprise beta).
- A secondary source claims "over a million vulnerabilities" found by "thousands of organizations"; I could not verify it against a primary Anthropic post.

---

## 3. OpenAI: Aardvark → Codex Security

### Takeaway
Codex Security is the cleanest statement of the "threat model → commit scan → sandbox reproduction → patch" loop, with an editable natural-language threat model that learns from severity feedback, and by late 2026 it has spread across a cloud product, a local plugin, a CLI for CI and an SDK, including triage of other scanners' backlogs.

### Cited Findings
- Aardvark (private beta, 2025) was renamed Codex Security and released as a research preview on 6 March 2026 for ChatGPT Enterprise, Business and Edu, with free access for open-source maintainers through a separate programme — [SiliconANGLE](https://siliconangle.com/2026/03/06/openai-introduces-codex-security-help-developers-fix-software-vulnerabilities/)
- Setup analyses a temporary copy of the repo in an isolated container and "can take up to several days" — [SiliconANGLE](https://siliconangle.com/2026/03/06/openai-introduces-codex-security-help-developers-fix-software-vulnerabilities/)
- Threat model: a long natural-language description of how the program works and where it may be vulnerable (for example flagging upload-accepting components); developers can edit it, and scans follow it — [SiliconANGLE](https://siliconangle.com/2026/03/06/openai-introduces-codex-security-help-developers-fix-software-vulnerabilities/)
- When connected to a repository it scans commits in reverse chronological order and builds a codebase-specific threat model; it can scan a full repo or commits; adjusting a finding's criticality feeds back into the threat model (snippet only) — [OpenAI help center](https://help.openai.com/en/articles/20001107-codex-security)
- Validation: findings are tested in a sandbox; reproduced ones are labelled validated; unconfirmed ones are filtered but their logs are kept so developers can recheck suspected false negatives — [SiliconANGLE](https://siliconangle.com/2026/03/06/openai-introduces-codex-security-help-developers-fix-software-vulnerabilities/)
- Patch: a minimal patch addressing the root cause is proposed for validated findings; code is not modified automatically (snippet only) — [OpenAI help center](https://help.openai.com/en/articles/20001107-codex-security)
- Surfaces listed in current docs: "Daybreak Defense Factory" (scans a GitHub repo, reviews findings from other tools, proposes fixes, tracks open/fixed), a local Codex Security plugin, a CLI for repeatable terminal scans and CI checks, and an SDK. Linked guides cover focusing scans, deep scans, reviewing PRs/commits/local diffs, "triaging backlogs from other scanners", generating and verifying patches, and exporting findings — [OpenAI docs](https://learn.chatgpt.com/docs/security.md)
- Vendor-reported results at launch: beta cut false positives by more than 50%; early adopters found 11,000+ critical and high findings; 14 CVEs in open-source projects (vendor claim) — [SiliconANGLE](https://siliconangle.com/2026/03/06/openai-introduces-codex-security-help-developers-fix-software-vulnerabilities/)
- OpenAI's post reports 1.2 million+ commits scanned in 30 days across the beta cohort, with 792 critical and 10,561 high-severity findings (vendor claim; snippet only, the page returned 403 to me) — [OpenAI](https://openai.com/index/codex-security-now-in-research-preview)
- Open-source targets named in coverage include OpenSSH, GnuTLS, PHP, Chromium, GOGS and libssh (snippet only) — [Techzine](https://www.techzine.eu/news/devops/139364/openai-unveils-codex-security-to-detect-vulnerabilities-in-ai-code)
- Third-party blogs say the CLI was open-sourced in mid-2026 with a find-validate-patch pipeline and SARIF output for CI; not confirmed against an OpenAI primary source — [Daniel Vaughan blog](https://codex.danielvaughan.com/2026/08/11/codex-security-cli-open-source-find-validate-patch-sarif-ci-pipeline/)
- Pricing is contested in secondary sources: one says usage-based on lines scanned, another says token billing with no per-scan estimate. Unverified — [beri.net](https://www.beri.net/article/openai-codex-security-cloud-continuous-repo-scanning-token-billing-research-preview-vs-sast)

### Inferences
- 792 + 10,561 findings over 1.2M commits is roughly one critical/high per 100 commits, a useful order-of-magnitude for sizing a PR-review queue (assuming the snippet figures are accurate).
- Keeping the logs of rejected candidates is a cheap, valuable design: it makes the false-negative side of the validator auditable.
- Reverse-chronological commit scanning implies the unit of work is the commit/diff with the threat model as shared context, not a file-by-file sweep.

### Gaps
- Sandbox internals (isolation, network policy, how the app is built and started) are not documented in what I could read.
- Exact verdict labels beyond "validated": not found.
- Official pricing and GA status: not found.
- Whether a fix is re-verified on a later scan: the docs mention tracking open and fixed findings, mechanism not described.

---

## 4. Google DeepMind: Big Sleep and CodeMender

### Takeaway
Google's line is research-first and tool-heavy: Big Sleep finds and reproduces bugs, CodeMender fixes them using a model plus real program-analysis tools and an LLM critique/judge loop, and humans review every patch before it goes upstream. Most public detail dates from 2025.

### Cited Findings
- CodeMender (announced 6 October 2025; 2025 material) is built on Gemini Deep Think and uses static analysis, dynamic analysis, differential testing, fuzzing and SMT solvers, plus a debugger and source browser for root-causing — [DeepMind](https://deepmind.google/discover/blog/introducing-codemender-an-ai-agent-for-code-security/)
- Multi-agent: "special-purpose agents" for sub-problems; an LLM-based critique tool diffs original and modified code to flag regressions, and an LLM judge configured for functional equivalence triggers self-correction — [DeepMind](https://deepmind.google/discover/blog/introducing-codemender-an-ai-agent-for-code-security/)
- Patch acceptance bar: fixes the root cause, functionally correct, no regressions, follows style guidelines; the agent auto-corrects compile errors and test failures it introduces; only then is the patch surfaced for human review — [DeepMind](https://deepmind.google/discover/blog/introducing-codemender-an-ai-agent-for-code-security/)
- Proactive hardening: it applied `-fbounds-safety` annotations to parts of libwebp, which would have made CVE-2023-4863 unexploitable — [DeepMind](https://deepmind.google/discover/blog/introducing-codemender-an-ai-agent-for-code-security/)
- Results: 72 security fixes upstreamed in six months, in projects up to 4.5 million lines; all patches human-reviewed before submission (vendor claim) — [DeepMind](https://deepmind.google/discover/blog/introducing-codemender-an-ai-agent-for-code-security/)
- Big Sleep reported its first 20 vulnerabilities in open-source projects such as FFmpeg and ImageMagick in August 2025; each was found and reproduced by the agent with a human in the loop before reporting (2025 material) — [TechCrunch](https://techcrunch.com/2025/08/04/google-says-its-ai-based-bug-hunter-found-20-security-vulnerabilities/)
- Google says Big Sleep found CVE-2025-6965 in SQLite, a flaw known only to threat actors and at risk of exploitation (vendor claim) — [SecurityWeek](https://www.securityweek.com/google-says-ai-agent-thwarted-exploitation-of-critical-vulnerability/amp/)
- 2026: Google reported AI helped Chrome fix 1,072 security bugs across two releases; secondary reporting attributes this to a Gemini-based harness over the Chrome codebase, not to Big Sleep alone (snippet only) — [BleepingComputer](https://www.bleepingcomputer.com/news/google/google-says-ai-helped-chrome-fix-1-072-security-bugs-in-two-releases/amp/)

### Inferences
- CodeMender is the strongest example of "the model proposes, deterministic tools dispose": differential testing and fuzzing as the regression gate, the LLM judge as a second check.
- "Class elimination" (compiler annotations, safer APIs) is a distinct remediation mode from point fixes, echoed by Devin's "refactor the vulnerability class".

### Gaps
- No 2026 DeepMind technical paper or product release for CodeMender was found; status as a customer product is unknown.
- Triggers, pricing, BYO-scanner, memory: not applicable / not found.
- No current Big Sleep total for 2026 found.

---

## 5. GitHub: Copilot Autofix, agentic autofix, AI Scan, security campaigns, AI secret detection

### Takeaway
GitHub keeps deterministic CodeQL as the gate and adds AI in three bounded places: advisory AI findings on PRs for what CodeQL does not cover, an agent that fixes existing alerts in draft PRs, and AI detection of unstructured secrets. Its notable design decision is that AI findings cannot block a merge.

### Cited Findings
- AI Scan for pull requests went GA on 15 October 2026. It runs automatically on PRs when code scanning and the AI Scan setting are enabled; findings appear beside CodeQL results with an AI indicator, and may include explanations and suggested fixes (snippet only) — [GitHub changelog](https://github.blog/changelog/2026-10-15-ai-scan-for-pull-requests-generally-available/)
- AI Scan findings are advisory: they do not fail the code-scanning check and cannot block merges via rulesets; it does not run on PRs from forks or from Dependabot; billed in Code Security AI Credits, no Copilot licence required (snippet only) — [GitHub changelog](https://github.blog/changelog/2026-10-15-ai-scan-for-pull-requests-generally-available/)
- Since 16 September 2026 AI Scan no longer requires CodeQL default setup (snippet only) — [GitHub changelog](https://github.blog/changelog/2026-09-16-code-scanning-ai-scan-no-longer-requires-codeql-default-setup)
- AI detections were introduced on PRs in July 2026 to extend coverage to languages and frameworks CodeQL does not support (snippet only) — [GitHub changelog](https://github.blog/changelog/2026-07-14-code-scanning-shows-ai-security-detections-on-pull-requests/)
- Agentic autofix for code-scanning alerts went GA on 15 October 2026: default-branch alerts only, up to 25 alerts selected at a time, assigned to Copilot, output is a draft PR; enabled by an enterprise policy; consumes AI Credits and Actions minutes (snippet only) — [GitHub changelog](https://github.blog/changelog/2026-10-15-agentic-autofix-for-code-scanning-alerts-general-availability)
- Security campaigns (GA April 2025; 2025 material) bundle historical alerts and use Copilot Autofix to generate explanations and fixes at scale — [GitHub changelog](https://github.blog/changelog/2025-04-08-security-campaigns-are-now-generally-available-to-help-address-security-debt-at-scale)
- Generic secret detection uses AI to find unstructured secrets such as passwords that patterns miss (snippet only) — [GitHub docs](https://docs.github.com/en/code-security/responsible-use/security-and-quality-ai-features)
- GitHub's older claim: Copilot Autofix lets developers fix more than three times faster (vendor claim; 2024-25 material) — [GitHub blog](https://github.blog/news-insights/product-news/secure-code-more-than-three-times-faster-with-copilot-autofix/)
- Independent data point: GitHub SecLab's open-source Taskflow Agent (with GPT-5.4) scored F3 8.4, recall 0.077, below rule-based tools, in the RealVuln benchmark; the authors attribute it to auditing only 3-5 threat categories per repo — [RealVuln](https://arxiv.org/html/2604.13764v1)

### Inferences
- "AI findings never block" plus "no forks, no bots" is a conservative trust posture: non-deterministic output is advice, and untrusted PR content is not fed to the model. Both are sane defaults for an open-source harness.
- The 25-alert batch cap is an explicit blast-radius limit on an autonomous fixer.

### Gaps
- How AI Scan works internally (models, context, validation): not found.
- Whether agentic autofix runs tests or re-runs CodeQL before opening the draft PR: not confirmed.
- Validation verdict states, memory/suppression learning: not found.

---

## 6. Snyk: Agent Fix, Remediation Agent, Snyk Studio

### Takeaway
Snyk's design is deterministic-engine-first: its symbolic/rule engine finds issues and re-checks model-written fixes, and the 2026 Remediation Agent wraps that in a Scan → Plan → Fix → Verify loop with a "breakability" signal for dependency upgrades.

### Cited Findings
- DeepCode AI Fix was renamed Snyk Agent Fix and moved to "a new agentic architecture" in May 2026 (snippet only) — [Snyk docs](https://docs.snyk.io/scan-fix-and-prevent/scan-with-snyk/snyk-code/manage-code-vulnerabilities/fix-code-vulnerabilities-automatically)
- Hybrid fix check: the rule-based/symbolic engine re-analyses a proposed fix before showing it; up to five candidate fixes are offered (snippet only; older material) — [Snyk blog](https://snyk.io/blog/ai-code-security-snyk-autofix-deepcode-ai)
- Remediation Agent stages: Scan, Plan, Fix, Verify. The plan is "enriched with Snyk security intelligence, including breakability signals for SCA fixes" — [Snyk docs](https://docs.snyk.io/scan-fix-and-prevent/fix/remediation-agent)
- Fix methods by type: SCA bumps versions or adds overrides; SAST applies Agent Fix suggestions; containers edit the Dockerfile (base image or OS packages) — [Snyk docs](https://docs.snyk.io/scan-fix-and-prevent/fix/remediation-agent)
- Verify: the agent "rescans to confirm the vulnerability is resolved" and runs the app's existing tests; for containers it builds the image and rescans, rejecting a Dockerfile that no longer builds — [Snyk docs](https://docs.snyk.io/scan-fix-and-prevent/fix/remediation-agent)
- Breakability: before a dependency change Snyk assesses whether the upgrade is likely to break the build; in preview, with a local heuristic fallback — [Snyk docs](https://docs.snyk.io/scan-fix-and-prevent/fix/remediation-agent)
- Entry points and autonomy: IDE skills `/snyk-fix` and `/snyk-batch-fix` (proceeds automatically "when there is no breakability risk"); CLI `snyk fix --agentic --experimental` (prompts per fix unless `--auto-approve`, which also continues after test failures); campaigns run "once or on a schedule" on Snyk infrastructure and open PRs for review (open source only) — [Snyk docs](https://docs.snyk.io/scan-fix-and-prevent/fix/remediation-agent)
- The CLI needs a model provider (Anthropic, OpenAI, Bedrock, Vertex, LiteLLM, Ollama); status is Early Access — [Snyk docs](https://docs.snyk.io/scan-fix-and-prevent/fix/remediation-agent)
- Snyk Studio installs the CLI, the Snyk MCP server, the fix skills and "secure at inception" hooks for AI-generated code (snippet only) — [Snyk docs](https://docs.snyk.io/scan-fix-and-prevent/fix/remediation-agent)
- Independent data point: Snyk Code scored F3 17.4 (precision 0.282, recall 0.167) on RealVuln's 26 vulnerable Python repos — [RealVuln](https://arxiv.org/html/2604.13764v1)

### Inferences
- Gating autonomy on a risk signal (auto-proceed only when breakability is low) is a good pattern for dependency fix PRs.
- Rescan-with-the-same-detector is the cheapest fix verification; it proves the detector no longer fires, not that the bug is gone.

### Gaps
- No AI-native detection of business-logic flaws found in Snyk material.
- "AI Trust Platform" has no technical documentation I could find; it is a marketing umbrella.
- Fix success rates for the 2026 agent: not found.

---

## 7. Semgrep: Assistant / Multimodal, AI-powered detection, Memories

### Takeaway
Semgrep adds LLM reasoning on top of a deterministic engine and has the best-documented memory system: path-scoped natural-language "Memories" created by hand or suggested from developer triage, admin-approved, and applied to all future scans. It is also unusually candid that raw LLM IDOR detection is noisy and non-deterministic.

### Cited Findings
- AI-powered detection (part of Semgrep Multimodal) targets IDOR and ownership gaps, order/sequence mistakes, and workflow abuse (skipping steps such as shipping before checkout) — [Semgrep docs](https://docs.semgrep.dev/semgrep-code/ai-powered-detection-concepts)
- "AI-powered detection findings are inherently non-deterministic"; only full scans are supported (no diff/PR scans); all AI findings are rated high severity with no confidence attribute; not in dashboards; custom rules not supported — [Semgrep docs](https://docs.semgrep.dev/semgrep-code/ai-powered-detection-concepts)
- Model routing uses a "fast model" and a "quality model"; customers can bring their own provider, still consuming AI credits — [Semgrep docs](https://docs.semgrep.dev/semgrep-code/ai-powered-detection-concepts)
- In Semgrep's study, Claude's first-pass IDOR findings were 78% false positives; Semgrep claims 1.9x better IDOR recall than standalone coding assistants by starting from deterministic Pro Engine facts (vendor claim; 2025 material; snippet only) — [Semgrep blog](https://semgrep.dev/blog/2025/ai-powered-detection-with-semgrep); [Semgrep blog](https://semgrep.dev/blog/2025/can-llms-detect-idors-understanding-the-boundaries-of-ai-reasoning)
- Memories are natural-language instructions scoped by path (directory, repo, file). Two creation routes: authored by the security team, or auto-suggested when a developer dismisses a finding in PR review with a reason, then approved by an admin; applied "across all future scans" — [Semgrep blog, May 2026](https://semgrep.dev/blog/2026/inside-the-ai-memories-security-teams-are-writing)
- What teams actually write (analysis of thousands of memories): non-production environment 25.6%, framework protection 21.9%, trusted service context 10.4%, mock/sample data 8.5%, input-validation acknowledgment 8.2%, internal/admin-only paths 6.9%, test files 5.5%, archived code 4.4%, output encoding 2.9%, parameterised queries 2.7% — [Semgrep blog, May 2026](https://semgrep.dev/blog/2026/inside-the-ai-memories-security-teams-are-writing)
- Adding a memory triggers re-analysis of similar backlog findings (2025 material; snippet only) — [Semgrep blog](https://app.semgrep.dev/blog/2025/why-ai-powered-memories-are-the-future-of-semgrep-sast)
- Triage accuracy is framed by Semgrep as about 95% agreement with human triagers; a third-party review restates this as "95% accuracy", which is not the same metric (snippet only) — [Augment Code review](https://www.augmentcode.com/tools/semgrep-ai-code-review)
- Independent data point: Semgrep (rules only) scored F3 17.7, precision 0.205, recall 0.175 on RealVuln — [RealVuln](https://arxiv.org/html/2604.13764v1)

### Inferences
- The memory statistics are a ready-made schema for a suppression/context file: about half of all org knowledge is "this path is not production" or "the framework already protects this". An open-source harness could ship those as first-class fields.
- Requiring admin approval before a developer's dismissal becomes a durable memory is the control that stops suppression drift.

### Gaps
- Internal stages of AI-powered detection (which steps are deterministic) are not documented.
- No sandbox reproduction; validation is model reasoning plus static facts.
- GA status of AI-powered detection not confirmed.

---

## 8. Socket: supply-chain malware detection

### Takeaway
Socket runs a cost-tiered funnel on every new package version: registry-feed ingest, version diff, static analysis on everything, LLM review of the suspicious subset, sandboxing of selected samples, then human confirmation, with separate alert states for AI-suspected and human-confirmed malware. Reported time-to-detect is about five to seven minutes.

### Cited Findings
- Stages: ingest registry feed (minutes after publish, from the registry not GitHub) → unpack and diff against the previous version's manifest, dependencies and files → static analysis on every version in seconds (install hooks, capabilities, obfuscation, entropy, hashes of confirmed malware) → AI review of the suspicious subset (does the code's intent fit the package's purpose) → dynamic analysis of selected samples in a sandbox (network, file, process activity) → human confirmation → enforcement at PR and install time — [Socket glossary](https://socket.dev/glossary/malware-detection)
- Signals: `preinstall`/`install`/`postinstall`/`prepare` hooks; shell, network, filesystem, env, system-info, dynamic-code capabilities; hidden strings, high-entropy literals, computed `require`; a new install hook or dependency appearing in a later version; fit with purpose; hash match — [Socket glossary](https://socket.dev/glossary/malware-detection)
- Alert states: "Known malware" (hash or human-confirmed) versus "AI-detected potential malware / potential security risk / potential code anomaly"; only the first AI type is on by default; AI-detected malware goes to human review and is upgraded when confirmed — [Socket glossary](https://socket.dev/glossary/malware-detection); [Socket blog](https://socket.dev/blog/enhanced-security-scanning-with-improved-ai-alert-defaults)
- Time to detect (vendor claims): plain-crypto-js@4.2.1 about 6.5 minutes after publish (registry removal took about 3h26m); @antv wave of 639 versions, median about 6.7 minutes; keyv/cacheable average 5m18s; PyTorch Lightning compromise flagged in 18 minutes — [Socket glossary](https://socket.dev/glossary/malware-detection); [Socket blog](https://www.socket.dev/blog/lightning-pypi-package-compromised)
- Enforcement: install-time firewall that refuses the download; PR checks on dependency changes; the free firewall blocks confirmed malware and only warns on AI-detected; enterprise can block AI-detected; dependency cooldown (refuse versions younger than N) as a backstop that delays security patches — [Socket glossary](https://socket.dev/glossary/malware-detection)
- Stated weaknesses per layer: static cannot judge intent; LLMs are exposed to prompt injection, context limits and refusals; sandboxes miss time bombs, geofencing and gated C2; humans do not scale. A June 2026 sample used a 9.28 MB file with 3.5M+ tokens and refusal-triggering text to attack AI reviewers — [Socket glossary](https://socket.dev/glossary/malware-detection)
- Design rule from the page: "Treat refusals, timeouts, and parse failures as unknown, not clean" and treat AI-only verdicts as warnings unless risk tolerance calls for blocking — [Socket glossary](https://socket.dev/glossary/malware-detection)
- False positives are real in this space: OSV withdrew 157 malicious-package reports in May 2026 — [Socket glossary](https://socket.dev/glossary/malware-detection)
- npm itself added pre-publish scanning from 28 July 2026, typically about five minutes — [Socket glossary](https://socket.dev/glossary/malware-detection)

### Inferences
- For a defensive harness the cheap, high-value pieces are: diff each dependency bump against the previous version, flag new install hooks and new capabilities, apply a cooldown window, and treat model failures as "unknown".
- A harness that only watches advisories (CVE/GHSA) will miss malware for hours; the gap between Socket's 6 minutes and registry removal at 3.5 hours is the exposure window.

### Gaps
- Models used, sampling rate into the LLM/sandbox tiers, and false-positive rate: not published.
- All timing numbers are Socket's own; no independent measurement found.
- Pricing unit: not researched.

---

## 9. Endor Labs: reachability engine, AI SAST, AURI, AI Security Code Review

### Takeaway
Endor points its SCA call-graph/reachability engine at first-party code and layers agents on it: index and build the code graph, add framework/infra context, trace data flow, triage, classify. Its key scaling idea is to cheaply triage every function and spend deep model analysis only on the interesting ones.

### Cited Findings
- Five steps: (1) index code and build the code graph with code search/navigation, (2) add framework and infrastructure context such as internet exposure, (3) identify vulnerabilities by tracing data flow across files and services, (4) triage to remove false positives (for example spotting an existing sanitizer), (5) classify with CWE, severity and evidence. "Every function is triaged, and only the interesting ones get in-depth AI analysis"; confirmed findings include exploit validation and suggested remediation — [Endor Labs benchmark post](https://www.endorlabs.com/learn/ai-sast-benchmark-2x-more-real-vulnerabilities)
- AI Security Code Review uses three agent roles per change (developer: what changed and why; architect: design and logic flaws against the architecture; security engineer: effect on risk) (snippet only) — [Endor Labs](https://www.endorlabs.com/use-case/ai-security-review)
- AURI (launched March 2026) uses multiple agents and sub-agents for detection, exploitability evaluation, triage and remediation over a code context graph, exposed in IDEs, CI and to autonomous agents (snippet only) — [SecurityBrief](https://securitybrief.news/story/endor-labs-launches-auri-to-secure-ai-driven-coding)
- Vendor-run benchmark (published 30 June 2026, updated 10 November 2026) on eight open-source projects including OWASP BenchmarkJava, Juice Shop, WebGoat, Shopizer and the XBOW Validation Benchmarks, against Semgrep OSS, OpenGrep, Bearer, CodeQL, Claude Opus 4.7 and Codex GPT-5.5. Endor reports 192 real vulnerabilities (2.6x Opus 4.7, 3.5x Codex GPT-5.5, 2.4x Semgrep OSS), recall 0.435, F1 0.465; Codex precision 0.859 and Claude 0.718 with low recall; pattern scanners precision near 0.15; CodeQL recall 0.211 (vendor claim) — [Endor Labs benchmark post](https://www.endorlabs.com/learn/ai-sast-benchmark-2x-more-real-vulnerabilities)
- Method caveat: ground truth was built "by pooling every tool's true positives" plus manual review, and AI tools were run multiple times and aggregated — [Endor Labs benchmark post](https://www.endorlabs.com/learn/ai-sast-benchmark-2x-more-real-vulnerabilities)
- Coverage observation: on a large enterprise Java codebase, Claude and Codex prompted directly examined under 10% of the security-relevant code (vendor claim) — [Endor Labs benchmark post](https://www.endorlabs.com/learn/ai-sast-benchmark-2x-more-real-vulnerabilities)
- "Up to 95% fewer false positives / alerts" in pilots (vendor claim; snippet only) — [Endor Labs platform](https://www.endorlabs.com/platform)

### Inferences
- Even the vendor's own best recall is 0.435: more than half of known vulnerabilities in benchmark apps are missed by every tool. Recall, not precision, is the unsolved number.
- The "under 10% of code examined" claim is the core argument for a harness-enforced coverage ledger: a free-roaming agent stops early, so the harness must track which functions/routes have been examined.
- Pooled ground truth favours whichever tool finds the most, so the multipliers are directional only.

### Gaps
- Which steps are deterministic versus LLM is not labelled.
- Fix PR mechanics, post-fix verification, memory/customisation: not found.
- No independent replication of the benchmark.

---

## 10. Aikido Security: AutoTriage, AutoFix, Attack / Infinite

### Takeaway
Aikido is a consolidated scanner platform that uses AI mainly as a noise filter (AutoTriage) and patch writer (AutoFix), and closes the loop with an AI pentest product that retests after the fix merges, including a human approval pause before escalating an exploit.

### Cited Findings
- AutoTriage combines deduplication, reachability analysis and context correlation; vendor claims range from 85% fewer false positives to 95% fewer alerts (vendor claims, inconsistent; snippet only) — [AppSecSanta](https://appsecsanta.com/aikido)
- Aikido Attack runs "hundreds of autonomous agents" through Discovery, Exploitation and Validation against the running app, and becomes code-aware when repos are connected; it chains weaknesses into attack paths and validates exploitability (vendor claim; snippet only) — [Aikido](https://www.aikido.dev/attack/pentests)
- Closed loop: Attack finds an issue → AutoFix proposes a PR using the Attack agents' root-cause analysis → developer merges → the pentest is rerun to confirm the issue is resolved (snippet only) — [Aikido blog](https://www.aikido.dev/blog/the-future-of-pentesting-is-autonomous)
- Safety step: when a finding could be escalated, Attack pauses and shows the full attack analysis before going further (snippet only) — [Aikido](https://www.aikido.dev/attack/pentests)
- Aikido Infinite is the continuous variant: agents pentest every code change, validate, patch via AutoFix and retest (vendor claim; snippet only) — [Aikido](https://www.aikido.dev/use-cases/automated-penetration-testing)
- Commercial framing: "no High+ finding = money back" for pentests (vendor claim; snippet only) — [Aikido](https://www.aikido.dev/attack/pentests)
- Aikido also publishes a malware intelligence feed competing with Socket (snippet only) — [Aikido blog](https://www.aikido.dev/blog/aikido-intel-detects-malware-vulnerabilities-first)

### Inferences
- Replaying the original exploit after merge is the strongest form of fix verification on offer; Aikido, depthfirst and Devin all converge on it.
- An explicit pause-before-escalation gate is a reusable safety pattern for any agent that executes exploits.

### Gaps
- I did not open Aikido primary pages; everything here is from search summaries. Pipeline internals, verdict states, memory, pricing units and independent accuracy data: not found.

---

## 11. ZeroPath

### Takeaway
ZeroPath published the most concrete architecture of the startups: tree-sitter ASTs → call graph → graph enriched with endpoints and auth metadata → model-driven discovery in three buckets → class-specialised validation agents → patch with rescan. PR scans reuse a cached AST and re-parse only changed nodes. The post is marked historical.

### Cited Findings
- The post is kept "for historical reference"; the architecture has since evolved — [ZeroPath](https://zeropath.com/blog/how-zeropath-works)
- Triggers: manual/scheduled full scans (to catch code merged without PR checks); PR scans as a GitHub check that "avoids using CI/CD minutes", analysing only modified code in about 30 seconds on average; "Auto AppSec Mode" where scheduled scans auto-open remediation PRs for high-severity issues — [ZeroPath](https://zeropath.com/blog/how-zeropath-works)
- Application identification: agents map directory boundaries per application and record descriptions, auth procedure and tech stack — [ZeroPath](https://zeropath.com/blog/how-zeropath-works)
- Deterministic layer: tree-sitter ASTs and a derived call graph across 16+ languages; for PRs "Only the nodes corresponding to updated code are re-parsed and integrated into the existing AST" — [ZeroPath](https://zeropath.com/blog/how-zeropath-works)
- Enrichment: endpoints identified; nodes annotated with request paths, HTTP methods, auth/authz mechanisms; middleware and security controls mapped — [ZeroPath](https://zeropath.com/blog/how-zeropath-works)
- Discovery buckets: conventional (SQLi, XSS, SSRF…), business logic (price manipulation, coupon abuse, workflow bypass), auth/authz (IDOR, missing function-level access control). Methods: AI source/sink analysis with data-flow tracing, natural-language rules converted into checks, and threat modelling that generates attack scenarios then verifies them by code investigation. Logic and auth investigations combine Tree-of-Thoughts with a ReAct-style tool loop — [ZeroPath](https://zeropath.com/blog/how-zeropath-works)
- SCA reachability: OSV.dev CVEs are mapped to functions and treated as sinks; a dependency is flagged only if user input can reach it after sanitizers and auth checks — [ZeroPath](https://zeropath.com/blog/how-zeropath-works)
- Validation: a multi-agent pipeline enumerates candidate attack paths, scores plausibility and impact "using CVSS 4.0 heuristics", "requests additional evidence whenever confidence falls below an acceptable threshold", and routes each class to a specialised verification agent — [ZeroPath](https://zeropath.com/blog/how-zeropath-works)
- Patching: a first pass decides patchability (hardcoded secrets and SSRF often marked unpatchable because they "often require redesign"); patches prefer existing sanitizers and minimal changes; checks for remediation, syntax and functional preservation, then a rescan; failures are refined; developers can adjust patches in the PR with natural-language commands — [ZeroPath](https://zeropath.com/blog/how-zeropath-works)
- Scale claims: 125,000+ scans per month, 750+ organisations (vendor claim) — [ZeroPath](https://zeropath.com/blog/how-zeropath-works)
- Claims findings in open-source repos owned by Netflix, Hulu and Salesforce (vendor claim; snippet only) — [ZeroPath](https://zeropath.com/blog/introducing-zeropath-v1)

### Inferences
- "Decide patchability first" is a useful gate: do not let the fixer attempt design-level problems; route them to humans.
- An enriched call graph whose nodes carry route + auth metadata is what makes missing-authorization detection tractable: the question becomes "which endpoints lack an authz attribute on the path to this data access".
- Running the PR check outside the customer's CI avoids the fork/secret-exposure problem and the CI-minutes cost.

### Gaps
- Current (post-evolution) architecture not documented in what I read.
- No sandboxed exploitation described; validation is reasoning-based.
- Published CVE list, false-positive rate, pricing unit: not found.

---

## 12. Corgea

### Takeaway
Corgea pairs an AST-based static layer with LLM reasoning (its BLAST engine) for logic and access-control flaws, treats each model finding as a hypothesis that must pass a verification pass, and can also sit on top of other scanners as a triage-and-fix layer.

### Cited Findings
- BLAST combines LLMs with AST-based static analysis to detect business-logic, broken access control and authentication issues, alongside standard classes (snippet only) — [AppSecSanta](https://appsecsanta.com/corgea); [Corgea](https://corgea.com/products/ai-sast)
- Works standalone or as a remediation layer accepting results from Checkmarx, Fortify, GitHub Advanced Security, Semgrep and Snyk (snippet only) — [AppSecSanta](https://appsecsanta.com/corgea)
- "A candidate finding from a model is a hypothesis, not a result"; the model reasons about context, then a verification pass follows (snippet only) — [Corgea](https://corgea.com/learn/ai-sast)
- Fix flow: generate fix → statically validate → open a PR with an explanation (snippet only) — [Corgea](https://corgea.com/products/ai-sast)
- Claims: false-positive rate below 5% versus 20%+ for conventional SAST (vendor claim); a July 2026 self-run benchmark on a public repo with 47 confirmed issues reports 89% recall and 82% precision (vendor claim; snippet only) — [AppSecSanta](https://appsecsanta.com/corgea); [Corgea blog](https://corgea.com/blog/top-ai-sast-tools-for-2026)

### Inferences
- Note the internal inconsistency: 82% precision in the self-run benchmark implies about 18% false positives, not "below 5%".

### Gaps
- No primary Corgea page was opened; pipeline details, scaling, sandbox validation, memory/policy features, triggers and pricing: not found.

---

## 13. DryRun Security

### Takeaway
DryRun is PR-first: a contextual analysis engine reviews each change, plain-English "Natural Language Code Policies" replace rule syntax, and a 2026 DeepScan agent adds full-repository reviews whose context feeds back into PR review.

### Cited Findings
- Contextual Security Analysis weighs five factors per change, the vendor's "SLIDE": surface, language, intent, design, environment (snippet only) — [The New Stack](https://thenewstack.io/root-out-vulnerabilities-in-github-as-you-merge-code-changes/)
- Natural Language Code Policies (announced January 2025; 2025 material) let teams state policies in plain English; a Custom Policy Agent enforces them on every PR with inline feedback (snippet only) — [DevOps.com](https://devops.com/dryrun-security-defines-application-security-policies-using-natural-language/)
- DeepScan Agent (3 February 2026) does full-repository reviews "in a few hours", covering workflows, identity controls, data flows, dependencies and trust boundaries; on-demand or scheduled; findings ordered by exploitability; its application context informs later PR risk evaluation (snippet only) — [GlobeNewswire](https://www.globenewswire.com/news-release/2026/02/03/3230986/0/en/DryRun-Security-Introduces-the-DeepScan-Agent-for-Rapid-Full-Codebase-Security.html); [Sacra](https://sacra.com/research/dryrun-security)
- A Code Insights MCP exposes findings to MCP-compatible assistants (snippet only) — [G2](https://www.g2.com/products/dryrun-security)
- Claims: 88% of seeded vulnerabilities detected across four stacks in its 2025 SAST Accuracy Report; 250,000+ code reviews per month (vendor claims; 2025 material; snippet only) — [G2](https://www.g2.com/products/dryrun-security)
- A competitor characterises DryRun's PR analysis as diff-scoped with validation limited to the diff (competitor claim; snippet only) — [ZeroPath comparison](https://zeropath.com/articles/zeropath-vs-dryrunsecurity)

### Inferences
- The "deep scan builds context, PR review consumes it" coupling is exactly the audit-once-then-review-every-PR shape of the target harness.
- Policies as prose, evaluated per PR, are the cheapest form of org customisation and suit repos where the security rule is a business rule ("only billing admins may call refund").

### Gaps
- No primary DryRun page opened. Validation method, verdict states, fix PRs (DryRun appears to guide rather than auto-fix), BYO-scanner, pricing: not found.

---

## 14. Pixee

### Takeaway
Pixee does not detect; it triages and fixes other scanners' findings. Its distinctive design is a router: deterministic open-source codemods where a known transformation exists, constrained LLM generation otherwise, and a separate evaluator call that scores every fix and suppresses those that fail.

### Cited Findings
- "Triage determines what is real; remediation fixes what is real" — [Pixee docs](https://docs.pixee.ai/platform/remediation)
- Routing: "The system checks whether a deterministic codemod exists for the vulnerability type"; otherwise "an AI-powered fix is generated using scanner-aware context" — [Pixee docs](https://docs.pixee.ai/platform/remediation)
- Codemods are "Pre-built, rule-based transformations encoding OWASP/SANS patterns", "sub-second, zero LLM cost", and the engines (codemodder-java, codemodder-python) are publicly inspectable — [Pixee docs](https://docs.pixee.ai/platform/remediation)
- AI fixes use "Constrained AI generation with dataflow-bounded context and per-rule knowledge base guidance"; context adapts between whole-file and targeted excerpts by file size, and depends on whether the full taint path is traceable — [Pixee docs](https://docs.pixee.ai/platform/remediation)
- Fix evaluation: "The evaluator runs as a separate inference call — the generator does not grade its own work." Rubric: Safety (no breaking changes or regressions), Effectiveness (resolves the vulnerability), Cleanliness (formatting, no extraneous changes). Failures get specific reasoning and a retry; "If a fix still cannot pass after retries, it is suppressed entirely." The three scores are printed in the PR description — [Pixee docs](https://docs.pixee.ai/platform/remediation)
- Multi-file fixes are planned by specialised agents and "Plans that cannot reach acceptable quality are not executed" — [Pixee docs](https://docs.pixee.ai/platform/remediation)
- Ingestion: 15 native scanner integrations (CodeQL, SonarQube, Semgrep, Snyk Code, Trivy, Datadog SAST…) plus any SARIF producer; "Native integrations benefit from richer metadata than generic SARIF ingestion" — [Pixee docs](https://docs.pixee.ai/platform/remediation)
- PRs are native on GitHub, GitLab, Azure DevOps and Bitbucket; the customer's review policies, CI and SAST re-scan apply; no runtime dependency — [Pixee docs](https://docs.pixee.ai/platform/remediation)
- Claims: 76% of generated fixes are merged after human review (vendor claim, said to cover 100,000+ PRs in 2024-25); triage removes "95%+" of false positives on one page and 60-70% on another (vendor claims, inconsistent; snippet only) — [Pixee docs](https://docs.pixee.ai/platform/remediation); [Pixee blog](https://www.pixee.ai/blog/best-automated-remediation-tools-2026)

### Inferences
- Merge rate is the most honest fix-quality metric anyone publishes; it measures developer acceptance, not correctness, but it is observable in any deployment and a harness should log it.
- Publishing evaluator scores in the PR body lets reviewers calibrate trust; suppressing rather than shipping low-scoring fixes protects that trust.
- Pixee leans on the customer's CI for regression testing rather than running tests itself.

### Gaps
- Triage verdict states and the memory/preferences system are on pages I did not open.
- Pricing unit: not found.

---

## 15. depthfirst

### Takeaway
depthfirst builds an organisation-level context and threat model (code, infrastructure, design docs), reviews every PR, validates code findings against running applications, opens fix PRs, and replays the original attack after merge. It also publishes dfbench, the most useful recent benchmark on detection, validation precision and differential (incremental) scanning cost.

### Cited Findings
- Stages on the site: build organisational context and a threat model (including ingesting design docs and mapping code, dependencies, infra and secrets) → prevent at source (block malicious packages before install; "reviews every pull request before it's merged") → find (code scan, dependency exposure, pentests of running apps) → prove and remediate ("validates code findings against running applications"; "generates ready-to-merge fixes and creates pull requests for the engineers responsible for the code") → re-test ("replays the original attack to verify that the vulnerability has been resolved after a fix is merged") — [depthfirst](https://depthfirst.com/)
- Modules: Code, Agentic Pentesting, Supply Chain (reachability from dependency to calling code), Dependency Firewall, Secrets (detect and validate credentials) — [depthfirst](https://depthfirst.com/)
- Governance line: "Set policy once. Every scan, fix, and agent action inherits it automatically"; a customer says it "got smarter over time by tracking context across scans" — [depthfirst](https://depthfirst.com/)
- Claims: 200+ CVEs across 72 popular open-source projects; 8x more true positives than traditional static tools and 85% fewer false positives in its first months; customers include AngelList, Lovable, Moveworks and Supabase; $40M Series A led by Accel in January 2026 (vendor claims) — [depthfirst](https://depthfirst.com/); [SecurityWeek](https://www.securityweek.com/depthfirst-raises-40-million-for-vulnerability-management/)
- dfbench v1: 253 examples, 910 vulnerabilities, median repo 2,169 files, 57% of vulnerabilities need reasoning across 3+ subsystems, 15% need cross-repo context, 27 weakness classes; scored examples are private to limit contamination — [dfbench v1](https://depthfirst.com/research/dfbench-v1)
- Three tasks: detection (recall over a scope), validation (precision on 27 curated examples), differential analysis (given a base commit with known vulnerabilities, update the state at a target commit; macro recall and cost) — [dfbench v1](https://depthfirst.com/research/dfbench-v1)
- Numbers shown on the homepage for its own model dfs-large1: 62.2% detection recall at $6.77/task, 18.3% validation precision, 75.6% differential macro recall at $1.34/task. Best listed: detection recall 69% for Mythos 5 run with Claude Security at $99.19/task, GPT 5.6 Sol (xhigh) 65.7% at $43.37/task; best validation precision 48.5% (Opus 5.5 high); best differential macro recall 79.5% at $1.78/task (vendor-run benchmark) — [depthfirst](https://depthfirst.com/)
- Findings: "We observe a clear inverse relationship between recall and precision"; stronger models emit more findings with weak preconditions or minimal impact; higher thinking modes reduced differential macro recall because agents "reason too deeply about existing vulnerabilities and conclude that there must still be some flaw"; one model scored higher precision by stopping after one or two hypotheses — [dfbench v1](https://depthfirst.com/research/dfbench-v1)
- A research post titled "How repeated sampling improves vulnerability detection" exists (not opened) — [depthfirst](https://depthfirst.com/)

### Inferences
- Economics: a differential (PR-style) task costs about $1-2 while a deep detection task costs $7-100. That is a 5-50x gap and justifies "audit once deeply, then review diffs".
- Best validation precision under 50% means a model-only validator is not enough; execution evidence or a human is still needed.
- The "overthinks and invents a remaining flaw" result argues for bounded effort on re-check tasks.

### Gaps
- Internal architecture, verdict states, custom-rule format, triggers and pricing: not found.
- dfbench is vendor-run with private scored examples; not independently reproduced.

---

## 16. Mobb

### Takeaway
Mobb is a fix-only layer that ingests SAST findings and applies researcher-written, largely deterministic fix patterns, using an LLM to fill in context; it is strongest on common OWASP-style classes and is distributed through scanner and ASPM partners.

### Cited Findings
- Fix logic is described as security-researcher-developed patterns combined with LLM capabilities; when more context is needed the LLM is asked to validate and expand it (snippet only) — [Toolradar](https://toolradar.com/tools/mobb)
- Ingests Checkmarx, CodeQL / GitHub Advanced Security, OpenText Fortify, Snyk, SonarQube and Semgrep/Opengrep; 100+ issue types (snippet only) — [Toolradar](https://toolradar.com/tools/mobb)
- "100% deterministic fixes" is marketing wording (vendor claim, unverified; snippet only) — [Toolradar](https://toolradar.com/tools/mobb)
- A partner notes fixes focus on OWASP Top 10 and other common patterns "where heuristic fixes are most reliable" (snippet only) — [ArmorCode](https://www.armorcode.com/blog/armorcode-mobb-automatic-fixes-right-where-you-need-them)
- Vibe Shield scans AI-generated code in the IDE in the background with MCP integrations; an IDE plan is listed at $20 per developer per month (snippet only) — [Toolradar](https://toolradar.com/tools/mobb)

### Inferences
- Mobb and Pixee make the same bet: for well-understood classes a fixed transformation beats a generated one. Per-developer pricing is the only pricing unit I found in this whole set.

### Gaps
- No primary Mobb page opened. Fix verification, tests, PR policy, triage, memory: not found.

---

## 17. Independent evaluations and criticism

### Takeaway
There is no independent, apples-to-apples benchmark of the commercial agentic products. The independent evidence that exists says three things: general-purpose LLM agents beat rule-based SAST on recall but still miss about half of seeded bugs; vendor-run benchmarks all crown the vendor; and the real-world constraint has moved from finding bugs to humans triaging and patching them.

### Cited Findings
- RealVuln (arXiv, April 2026): 26 intentionally vulnerable Python repos, 676 vulnerabilities plus 120 false-positive traps. Best general LLM (Claude Sonnet 4.6, agentic, shared prompt) precision 0.785 / recall 0.498; Opus 4.6 0.790 / 0.456 and completed only 19 of 26 repos; Semgrep 0.205 / 0.175; Snyk Code 0.282 / 0.167; SonarQube 0.611 / 0.065. The top-ranked tool is the authors' own product (recall 0.809, precision 0.388); they disclose the conflict — [RealVuln](https://arxiv.org/html/2604.13764v1)
- RealVuln authors: "we were unable to obtain access" to other commercial AI scanners; Python-only, educational targets, possible contamination, single runs — [RealVuln](https://arxiv.org/html/2604.13764v1)
- A third-party comparison concludes independent head-to-head benchmarking of the current AI engines "doesn't exist yet in public form" (snippet only) — [Augment Code](https://www.augmentcode.com/tools/best-ai-sast-tools)
- Vendor benchmarks each rank the vendor first: Endor (recall 0.435 vs. Claude/Codex lower), depthfirst dfbench, Corgea (89% recall), DryRun (88%) — [Endor Labs](https://www.endorlabs.com/learn/ai-sast-benchmark-2x-more-real-vulnerabilities); [depthfirst](https://depthfirst.com/); [Corgea blog](https://corgea.com/blog/top-ai-sast-tools-for-2026)
- curl ended its bug bounty at the end of January 2026 because of low-quality AI-generated reports; Stenberg wrote that the bounty gave people "too strong incentives to find and make up 'problems' in bad faith" — [The Register](https://www.theregister.com/2026/01/21/curl_ends_bug_bounty/)
- By October 2026 the problem had inverted: curl received 356 security reports in 2026 through 22 October versus 181 in all of 2025, and Stenberg is quoted: "Our current challenge is much harder: high volume, high quality" (as quoted by Cognition) — [Devin Security 2.0](https://devin.ai/blog/devin-security-2)
- Anthropic's own Glasswing data: 90.6% of assessed high/critical findings valid, 62.4% confirmed at that severity, 75 of 530 disclosed high/critical bugs patched by 22 May 2026; maintainers asked for slower disclosure — [Anthropic](https://www.anthropic.com/research/glasswing-initial-update)
- Cloud Security Alliance research note (8 June 2026) argues AI discovery is outpacing open-source patching capacity (snippet only) — [CSA](https://labs.cloudsecurityalliance.org/research/csa-research-note-glasswing-ai-vuln-patching-deficit-2026060/)
- VulnCheck audited the Glasswing disclosure ledger: it reports 4.4% of findings already marked duplicates, some reports "fully model-generated, without human review or triage", and a later post says the dashboard claims 421 upstream patches while the ledger shows 202 fixed (snippet only) — [VulnCheck](https://www.vulncheck.com/blog/anthropic-glasswing-receipts); [VulnCheck](https://www.vulncheck.com/blog/anthropic-glasswing-november-update)
- Vidoc Security reports the building blocks of Mythos-style discovery are reproducible with public models, "while reliable operationalization remains the real moat" (snippet only) — [Vidoc](https://blog.vidocsecurity.com/author/amadeusz-lisiecki)
- Supply-chain false positives: OSV withdrew 157 malicious-package reports in May 2026 — [Socket glossary](https://socket.dev/glossary/malware-detection)
- Latio's 2026 Application Security report (James Berthoty) is cited by vendors as saying AI-driven SAST and AI pentesting are redefining detection and that false-positive reduction now outweighs finding volume; I could not read the report itself (snippet only) — [Latio report copy](https://www.legitsecurity.com/hubfs/2026-Latio-Application-Security-Report.pdf)

### Inferences
- Any accuracy number in sections 1-16 should be read as a vendor claim on a vendor-chosen dataset.
- The curl arc (slop → high-volume high-quality) shows the harness's output discipline matters as much as detection: reproduce before reporting, dedupe, and rate-limit to the consumer's capacity.

### Gaps
- tl;dr sec and Software Analyst Cyber Research coverage: not retrieved.
- CyberGym and SastBench results for these specific products: not found.
- No independent false-positive measurements for Devin Security, Claude Security, Codex Security, ZeroPath, Corgea, DryRun, Aikido or depthfirst.

---

## 18. Cross-cutting: shared patterns, real differences, open problems

### Takeaway
The field has converged on one skeleton — context/threat model → cheap selection → parallel investigation → reduce/dedupe → independent validation → fix in an isolated environment → re-check — and differs mainly in what counts as proof (model reasoning, static re-scan, or executed exploit) and where determinism sits. Recall, severity calibration, validation precision and human patch capacity are all unsolved.

### Cited Findings
**Shared patterns**
- An editable, persistent threat model or context document that steers scans and severity: Devin ("living document"), Codex Security (editable natural-language model, updated by severity feedback), Claude Security (per-project threat model plus knowledge base), depthfirst (threat model from code, infra and design docs) — [Devin](https://devin.ai/blog/devin-security-2); [SiliconANGLE](https://siliconangle.com/2026/03/06/openai-introduces-codex-security-help-developers-fix-software-vulnerabilities/); [Help Net Security](https://helpnetsecurity.com/2026/10/22/claude-security-continuous-scanning-update); [depthfirst](https://depthfirst.com/)
- Cheap-everywhere, expensive-on-a-subset funnels: Endor ("Every function is triaged, and only the interesting ones get in-depth AI analysis"), Socket (static on every version, LLM on the suspicious subset, sandbox on samples), Devin (map then batch) — [Endor Labs](https://www.endorlabs.com/learn/ai-sast-benchmark-2x-more-real-vulnerabilities); [Socket](https://socket.dev/glossary/malware-detection); [Devin](https://devin.ai/blog/devin-security-2)
- Deep baseline once, then incremental: Claude Security (baseline then risk-timed change scans), Devin (incremental scans), ZeroPath (cached AST, re-parse changed nodes), Codex (commit scanning), DryRun (DeepScan context feeding PR review) — [Help Net Security](https://helpnetsecurity.com/2026/10/22/claude-security-continuous-scanning-update); [devin.ai/security](https://devin.ai/security); [ZeroPath](https://zeropath.com/blog/how-zeropath-works); [GlobeNewswire](https://www.globenewswire.com/news-release/2026/02/03/3230986/0/en/DryRun-Security-Introduces-the-DeepScan-Agent-for-Rapid-Full-Codebase-Security.html)
- The generator never grades itself: Pixee's separate evaluator call, Anthropic's adversarial verification pass and separate filter call, ZeroPath's class-specialised verifiers, CodeMender's LLM judge — [Pixee](https://docs.pixee.ai/platform/remediation); [Help Net Security](https://www.helpnetsecurity.com/2026/02/23/anthropic-claude-code-security-scan/); [ZeroPath](https://zeropath.com/blog/how-zeropath-works); [DeepMind](https://deepmind.google/discover/blog/introducing-codemender-an-ai-agent-for-code-security/)
- Human approval before merge is universal in what I read; the nearest things to autonomy are ZeroPath's auto-opened PRs, Snyk's `--auto-approve`, and Devin's infrastructure mitigations — [ZeroPath](https://zeropath.com/blog/how-zeropath-works); [Snyk](https://docs.snyk.io/scan-fix-and-prevent/fix/remediation-agent); [Cognition](https://cognition.com/blog/devin-security)
- Bring-your-own-scanner is now standard for the agent platforms (Devin, Codex Security "triaging backlogs from other scanners", Corgea, Pixee, Mobb), usually via SARIF/CSV/API with original IDs preserved — [Devin](https://devin.ai/blog/devin-security-2); [OpenAI docs](https://learn.chatgpt.com/docs/security.md); [Pixee](https://docs.pixee.ai/platform/remediation)

**Real differences**
- Standard of proof. Executed reproduction against a running build: Devin, Codex Security, depthfirst, Aikido Attack. Model reasoning plus static facts: Semgrep, ZeroPath (as documented), Corgea, Claude Security (as far as published). Deterministic re-scan only: Snyk — sources as in the product sections above.
- Fix verification. Reproduce → patch → rerun reproduction + existing tests in a dedicated VM (Devin); differential testing/fuzzing/LLM judge (CodeMender); rescan + existing tests (Snyk); independent rubric scoring, relying on the customer's CI (Pixee); replay the attack after merge (depthfirst, Aikido); reopen if the bug reappears (Claude Security) — sources as above.
- Where determinism lives. Deterministic detector with AI on top (GitHub CodeQL, Snyk, Semgrep); deterministic graph feeding model reasoning (ZeroPath, Endor); deterministic fixer with AI fallback (Pixee, Mobb); model-first with tools (Devin, Codex, Claude, CodeMender) — sources as above.
- Gating policy. GitHub makes AI findings advisory and non-blocking; Socket blocks only human-confirmed malware by default — [GitHub changelog](https://github.blog/changelog/2026-10-15-ai-scan-for-pull-requests-generally-available/); [Socket](https://socket.dev/glossary/malware-detection)
- Memory. Semgrep has a first-class, path-scoped, admin-approved memory object with published usage statistics; Anthropic's action uses two plain text files; DryRun uses prose policies; most others expose only the threat model — [Semgrep](https://semgrep.dev/blog/2026/inside-the-ai-memories-security-teams-are-writing); [Anthropic README](https://cdn.jsdelivr.net/gh/anthropics/claude-code-security-review@main/README.md)

**Open problems (evidence-backed)**
- Recall: best reported figures are about 0.44 (Endor, own benchmark), 0.50 (best general LLM, RealVuln), 62-69% (dfbench detection at $7-99 per task) — [Endor Labs](https://www.endorlabs.com/learn/ai-sast-benchmark-2x-more-real-vulnerabilities); [RealVuln](https://arxiv.org/html/2604.13764v1); [depthfirst](https://depthfirst.com/)
- Coverage: agents prompted directly examined under 10% of security-relevant code on a large Java codebase (vendor claim) and one frontier model failed to finish 7 of 26 small repos — [Endor Labs](https://www.endorlabs.com/learn/ai-sast-benchmark-2x-more-real-vulnerabilities); [RealVuln](https://arxiv.org/html/2604.13764v1)
- Validation precision: best listed is 48.5% on dfbench; recall and precision trade off inversely — [depthfirst](https://depthfirst.com/); [dfbench v1](https://depthfirst.com/research/dfbench-v1)
- Severity calibration: 90.6% valid but only 62.4% correctly high/critical — [Anthropic](https://www.anthropic.com/research/glasswing-initial-update)
- Non-determinism: Semgrep states AI findings differ between runs; Endor and RealVuln both note run-to-run variance — [Semgrep docs](https://docs.semgrep.dev/semgrep-code/ai-powered-detection-concepts); [RealVuln](https://arxiv.org/html/2604.13764v1)
- Authorization and business logic: first-pass LLM IDOR findings were 78% false positives in Semgrep's study (2025 material; snippet only) — [Semgrep blog](https://semgrep.dev/blog/2025/can-llms-detect-idors-understanding-the-boundaries-of-ai-reasoning)
- Prompt injection against the reviewer: Anthropic's action is "not hardened against prompt injection attacks"; GitHub AI Scan skips fork PRs; Socket has seen packages built to make AI reviewers refuse or overflow — [Anthropic README](https://cdn.jsdelivr.net/gh/anthropics/claude-code-security-review@main/README.md); [GitHub changelog](https://github.blog/changelog/2026-10-15-ai-scan-for-pull-requests-generally-available/); [Socket](https://socket.dev/glossary/malware-detection)
- Human capacity: the bottleneck is "the human capacity to triage, report, and design and deploy patches" — [Anthropic](https://www.anthropic.com/research/glasswing-initial-update)

### Inferences (design ideas worth borrowing for an open-source defensive harness)
- Keep a versioned, human-editable threat model and knowledge file per repo/project; feed severity corrections back into it (Codex, Claude Security, Devin).
- Build a deterministic index first (tree-sitter AST, call graph, routes with auth metadata) and use it both to select work and to keep a coverage ledger, so "what has not been examined" is measurable (ZeroPath, Endor).
- Use a map → batch → reduce shape with a dedicated reducer that dedupes and chains findings; keep rejected candidates and their logs (Devin, Codex).
- Separate three judgements with separate evidence: is it real, how severe is it here, is it fixed. Never overwrite upstream severity; never auto-downgrade KEV items (Devin, Glasswing data).
- Use explicit verdict states that include "inconclusive / needs human" and treat model refusal, timeout or parse failure as unknown, not clean (Devin, Socket).
- Validate with a different call than the generator, and prefer executed evidence for high-severity items; expect under 50% precision from model-only validation (Pixee, dfbench).
- For fixes: decide patchability first; prefer deterministic codemods where they exist; reproduce → patch → rerun reproduction + existing tests in an isolated environment; put the evidence and scores in the PR; cap batch size (ZeroPath, Pixee, Devin, GitHub's 25-alert cap).
- Reconcile finding state against the code on every scan: mark fixed when the code changes by any route, reopen on regression (Claude Security).
- Store memory as path-scoped prose with an approval step; seed the schema with the categories teams actually use (non-production paths, framework protections, trusted internal sources, test/mock data) (Semgrep).
- For dependencies: diff every bump against the previous version, flag new install hooks/capabilities/obfuscation, apply a cooldown window, and gate auto-fix on a breakability estimate (Socket, Snyk).
- Treat PR content and package content as hostile input to the model; do not run on untrusted forks with secrets; make AI findings advisory by default (Anthropic README, GitHub).
- Budget by task type: differential/PR review is roughly $1-2 per task versus $7-100 for deep detection in dfbench, so spend depth on the baseline and on high-risk diffs.

### Gaps
- No vendor publishes how the app is built and started for sandbox validation on arbitrary repos, which is likely the hardest engineering piece.
- No product documents auto-merge; none publishes a regression rate for merged AI fixes.
- No public data on how well learned suppressions hold up over time, or on memory poisoning.
- Pricing units were mostly not found (only Mobb's per-developer IDE price, GitHub's AI Credits, and unverified Codex Security token/line billing).
- Many startup sections (Aikido, Corgea, DryRun, Mobb) rest on search summaries rather than primary pages; the report writer should treat them as lower confidence.
