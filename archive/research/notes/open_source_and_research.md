# Open-source and research landscape for AI-agent-driven defensive security (as of 12 November 2026)

Method notes for the report writer:
- Star counts, licences (SPDX as detected by GitHub), last-push dates and latest-release tags were read from the public GitHub API and `releases.atom` feeds on 2026-11-12. They are cited to the repo URL.
- "Output format" entries in the building-block tables come from general knowledge of each tool's documentation and were NOT re-verified in this session unless a source other than the repo is cited. Treat them as probably right, check before relying on them.
- Many 2026 facts came from search summaries of secondary sources. Where I did not open the primary page, the finding says so.
- No offensive technique detail was collected.

## 1. Does an open-source project already do most of this? If so, which, and what does it lack?

### Takeaway
No. As of November 2026 there is no maintained open-source project that is always-on, covers code + dependencies + cloud + identities + logs, and proposes fixes. The pieces exist separately: strong per-scan code-audit harnesses (OpenAI codex-security, Cloudflare security-audit-skill, Anthropic's unmaintained reference harness, Trail of Bits skills), a log/SOC-only platform (AiSOC), and offensive-leaning pentest agents (Strix, PentAGI). Nothing joins them over a shared asset graph and case file.

### Cited Findings

#### Closest candidates and what each lacks

| Project | What it is | Licence | Stars / activity (2026-11-12) | What it lacks for this harness |
|---|---|---|---|---|
| openai/codex-security | CLI + TypeScript SDK to find, validate and fix code vulnerabilities; saves a threat model; imports third-party scanner results; exports SARIF/JSON/CSV; tracker integrations (Linear, Jira, GitHub) | Apache-2.0 | 12,323 stars; v0.10.0 released 2026-11-12; repo created 2026-07-13 | Per-scan, not always-on (examples are CI and a weekly schedule); code only, no dependencies/cloud/identity/logs mentioned; some features gated behind "Trusted Access for Cyber" |
| cloudflare/security-audit-skill | Coding-agent skill: six-phase audit with isolated hunters, fresh verifiers, coverage ledger, schema-checked `findings.json` | MIT | 71,106 stars; no releases; 14 commits on main; last push 2026-09-14; 46 open issues, 80 open PRs | A skill, not a service: single repo, single run, no scheduler, no state store beyond files, code only |
| anthropics/defending-code-reference-harness | Skills (`/threat-model`, `/vuln-scan`, `/triage`, `/patch`) plus an autonomous recon → find → verify → dedupe → report → patch pipeline; also a detection-and-response pipeline (`/dnr-hunt`, `/dnr-respond`) over logs | Apache-2.0 | ~7.7k stars (page read 2026-11-12); no releases | README: "This repo is not maintained and is not accepting contributions" and "a reference, not a product"; autonomous pipeline configured for C/C++ memory bugs only |
| trailofbits/skills | 47 plugins in 9 categories (19 code-auditing, 9 verification), incl. static-analysis (CodeQL, Semgrep, SARIF), fp-check, variant-analysis, supply-chain-risk-auditor, agentic-actions-auditor, patching-bugs | CC-BY-SA-4.0 | 8,157 stars; pushed 2026-11-12; created 2026-01-14 | Interactive skills for a human auditor; no continuous mode described; share-alike licence on the prompt text |
| anthropics/claude-code-security-review | GitHub Action reviewing PR diffs with a second false-positive filtering pass | MIT | 6,858 stars; last push 2026-02-11; no releases | PR-only; README says it "is not hardened against prompt injection attacks and should only be used to review trusted PRs" |
| beenuar/AiSOC | Self-hosted "AI SOC": ingest → detection rules → incidents → agent investigation → human-approved response; 93 connectors; Kafka + Postgres; "Investigation Ledger" of every prompt, tool call and verdict | MIT | 7,490 stars; v23.3.0 on 2026-11-12; created 2026-05-02; funded by Cyble | Logs/alerts only, nothing on code or dependencies; default model is a local `llama3.2:3b` and the page says no hosted provider has been tested; very young, very fast version churn |
| usestrix/strix | AI pentest agents that run code dynamically and confirm findings with PoCs in a Docker sandbox | Apache-2.0 | 75,168 stars; v1.7.1 on 2026-11-10 | Offensive testing tool; "continuous pentesting", PR review and autofix are Strix Cloud (paid), not the OSS CLI; publishes no accuracy metrics |
| vxcontrol/pentagi | Self-hostable autonomous pentest system | MIT | 34,027 stars; v2.2.0 on 2026-10-05 | Offensive scope, not a monitor |
| TracecatHQ/tracecat | Open-source security automation / SOAR with agents | AGPL-3.0 | 3,906 stars; 1.5.0-alpha.2 on 2026-11-10 | Workflow engine, not an investigator across code and cloud; AGPL |
| trailofbits/buttercup | AIxCC 2nd-place cyber-reasoning system: fuzzing (libFuzzer, Jazzer) + LLM test cases + multi-agent patching | AGPL-3.0 | 1,749 stars; only release is v1.0 (2025-08-14); pushed 2026-11-02 | Needs fuzz harnesses (OSS-Fuzz-style targets); C/Java memory-safety focus; AGPL |

- Sources for the table: [openai/codex-security](https://github.com/openai/codex-security); [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill); [anthropics/defending-code-reference-harness](https://github.com/anthropics/defending-code-reference-harness); [trailofbits/skills](https://github.com/trailofbits/skills); [anthropics/claude-code-security-review](https://github.com/anthropics/claude-code-security-review); [beenuar/AiSOC](https://github.com/beenuar/AiSOC); [usestrix/strix](https://github.com/usestrix/strix); [vxcontrol/pentagi](https://github.com/vxcontrol/pentagi); [TracecatHQ/tracecat](https://github.com/TracecatHQ/tracecat); [trailofbits/buttercup](https://github.com/trailofbits/buttercup)

#### Details worth keeping

- codex-security supports OpenAI, Amazon Bedrock, OpenRouter, Fireworks AI and others as model providers, so it is not locked to one vendor. Its local dashboard (`serve`) has been removed. — [openai/codex-security](https://github.com/openai/codex-security)
- Cloudflare's skill separates finder from checker: "the agent that checks a finding is never the one that found it." Verdicts are `confirmed`, `needs_validation` or `rejected`. Without an OS-enforced, network-less sandbox, target code is not run and leads stay `needs_validation`. — [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill)
- Cloudflare states: "In our test runs, a single run found roughly half of the vulnerabilities that repeated runs found in total." — [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill)
- Anthropic's reference harness runs "each agent inside a gVisor container with egress restricted to the Claude API", and agent-spawning commands refuse to start outside the sandbox unless overridden. — [anthropics/defending-code-reference-harness](https://github.com/anthropics/defending-code-reference-harness)
- In that harness, "The only thing that crosses over from the find agent to the grader is the proof of concept it produced." A patch must build, stop the original PoC, pass tests, and survive a fresh find agent. — [anthropics/defending-code-reference-harness](https://github.com/anthropics/defending-code-reference-harness)
- AiSOC: agents call typed tools and "the model never writes SQL"; verdicts citing unseen evidence go to human review; approvers cannot be the requester; no vendor action without a human unless a tenant grants autonomy per action. — [beenuar/AiSOC](https://github.com/beenuar/AiSOC)
- Alias Robotics CAI (9,858 stars) was archived on 2026-08-28: "CAI is no longer under active development", work moved to a commercial product (CSI). Its licence mixes MIT components with "proprietary additions licensed for research purposes only". Last public PyPI version was 0.5.10 (December 2025). — [aliasrobotics/cai](https://github.com/aliasrobotics/cai)
- CAI's README warns that its documented prompt-injection weaknesses will not be fixed in the archive; its four-layer guardrail design is in arXiv:2508.21669. — [aliasrobotics/cai](https://github.com/aliasrobotics/cai)
- PentestGPT: MIT, 16,408 stars, v1.0.0 on 2025-12-24, last push 2026-07-14. — [GreyDGL/PentestGPT](https://github.com/GreyDGL/PentestGPT)
- Strix guardrail is a usage notice ("Authorized use only", written permission required), not a technical control described on the page. — [usestrix/strix](https://github.com/usestrix/strix)
- google/oss-fuzz-gen is archived; README opens "This repository is no longer being maintained." (1,453 stars, Apache-2.0). — [google/oss-fuzz-gen](https://github.com/google/oss-fuzz-gen)
- Sec-Gemini is not open: `google/sec-gemini` holds only Python and TypeScript SDKs for "an experimental cybersecurity-focused AI from Google" and says it "is not an officially supported Google product". — [google/sec-gemini](https://github.com/google/sec-gemini)
- Google Big Sleep and CodeMender are not open source; they are known from blog posts only. CodeMender had upstreamed 72 security fixes in six months as of October 2025, all human-reviewed. — [Google DeepMind](https://deepmind.google/blog/introducing-codemender-an-ai-agent-for-code-security/)
- Cisco Foundation-sec-8B is an open-weight, 8B-parameter security model built on Llama 3.1 8B; the original model card lists Apache 2.0. A reasoning variant followed in January 2026 and can be run on-prem or air-gapped. (Search summary; exact licence of the reasoning variant not confirmed.) — [Cisco blog](https://blogs.cisco.com/security/foundation-sec-8b-reasoning-worlds-first-security-reasoning-model); [Hugging Face](https://huggingface.co/fdtn-ai/Foundation-Sec-8B)
- protectai/vulnhuntr (AGPL-3.0, 2,820 stars) has not been pushed since 2025-02-06. — [protectai/vulnhuntr](https://github.com/protectai/vulnhuntr)
- FunnyWolf/agentic-soc-platform: 1,229 stars, no licence detected by GitHub, last push 2026-09-29. — [FunnyWolf/agentic-soc-platform](https://github.com/FunnyWolf/agentic-soc-platform)

#### DARPA AIxCC finalists (all open-sourced)

- Final round: 63 synthetic challenges; 54 found (86%, up from 37% at semifinals); 43 patched (68% of those found, up from 25%). Systems also found 18 real, non-synthetic vulnerabilities (6 C, 12 Java) and produced 11 real patches. Average time to patch about 45 minutes; about $152 per task; more than 54 million lines analysed. — [DARPA](https://www.darpa.mil/news/2025/aixcc-results)
- Ranking: Team Atlanta ($4M), Trail of Bits ($3M), Theori ($1.5M). All seven finalist systems to be released under OSI-approved licences. — [DARPA](https://www.darpa.mil/news/2025/aixcc-results)
- Repos: Atlantis is GPL-3.0 per its LICENSE file (661 stars, last push 2025-11-25); Theori's archive is AGPL-3.0, archived, last push 2025-08-05 (274 stars); Shellphish Artiphishell is MIT, last push 2025-08-27 (143 stars). — [Team-Atlanta/aixcc-afc-atlantis](https://github.com/Team-Atlanta/aixcc-afc-atlantis); [theori-io/aixcc-afc-archive](https://github.com/theori-io/aixcc-afc-archive); [shellphish/artiphishell](https://github.com/shellphish/artiphishell)
- Buttercup: 28 vulnerabilities found, 19 patches applied, >90% accuracy, PoVs across 20 of the CWE Top 25, >100,000 LLM requests. It used only cheaper, non-reasoning models. — [Trail of Bits](https://blog.trailofbits.com/2025/08/09/trail-of-bits-buttercup-wins-2nd-place-in-aixcc-challenge/)
- Spend: Trail of Bits $39.6k total ($181/point); Team Atlanta $103.3k ($263/point); Theori $31.8k ($151/point). — [Trail of Bits](https://blog.trailofbits.com/2025/08/09/trail-of-bits-buttercup-wins-2nd-place-in-aixcc-challenge/)
- Trail of Bits believes accuracy in bundling bug, PoV and patch was key to its placing, since wrong patches were penalised. — [Trail of Bits](https://blog.trailofbits.com/2025/08/09/trail-of-bits-buttercup-wins-2nd-place-in-aixcc-challenge/)
- Theori RoboDuck was "LLM-first". A single-token LLM classifier scored every report (about $0.001 each); only the top 20% went to a tool-using validation agent (about $0.50 each). Agents used dedicated source-browsing tools, not arbitrary shell. — [Theori](https://theori.io/blog/aixcc-and-roboduck-63447)
- Theori: the static analyser Infer had a false-positive rate of about 99.9% in their use; "most of the work was scaffolding, and most failures came from it rather than the overall approach". — [Theori](https://theori.io/blog/aixcc-and-roboduck-63447)
- Team Atlanta's Atlantis used an ensemble of patching agents; a summary of its technical report says no single agent solved all cases and LLM use was rate-limited and budgeted per module. (Search summary of arXiv:2509.14589, not opened.) — [arXiv](https://arxiv.org/abs/2509.14589v1)

### Inferences
- The gap is integration and persistence, not model capability or scanner availability. Every strong open project is a per-run code auditor or a single-surface tool.
- The two most reusable code-audit designs for a TypeScript harness are codex-security (Apache-2.0 TypeScript SDK, SARIF in and out) and the Cloudflare skill (MIT, file-based ledger and schema). The Anthropic harness is a design reference only.
- Vendors tend to open-source the single-run starting point and keep the fleet system private: Cloudflare says the skill "seeded" its internal multi-stage, fleet-wide harness; Strix keeps continuous mode in its cloud; CAI was closed entirely. An open always-on system would be competing with the withheld half.
- Star counts are a poor maturity signal here: the Cloudflare skill has 71k stars on 14 commits, and Strix has 75k.
- AIxCC systems are valuable for lessons (validation, cost tiering, ensembles) more than as dependencies: they assume fuzz harnesses and mostly carry GPL/AGPL licences.

### Gaps
- Kai (Dria), described in search results as "an open security harness that runs on your own models", could not be read (HTTP 402). Its licence, scope and maturity are unknown.
- Open-Kritt (AGPL-3.0, Docker Compose, agents that find vulnerabilities in code) and OpenSOAR (Apache-2.0, beta) appeared only in marketing-style pages; not verified.
- I did not verify whether codex-security's "validation" runs in a sandbox locally; the README page did not say.
- Latio Tech's 2026 AI security market report and specific tl;dr sec issues were located but not read; no practitioner survey of open-source always-on agents was found.
- No reliable source was found for an open-source project covering identities (IdP posture, access review) with agents.

## 2. Which building blocks are the safe defaults per surface, and which have licence or maintenance risks?

### Takeaway
Permissively licensed, actively released defaults exist on every surface (Apache-2.0 or MIT: OSV-Scanner, Trivy, Grype/Syft, Scorecard, zizmor, poutine, Prowler, Checkov, Cartography, Falco, gitleaks/betterleaks). The traps are rule packs and data, not engines: Semgrep rules, CodeQL's terms, Elastic detection rules, OpenCVE (BSL), Canarytokens (modified GPL) and several AGPL tools. NVD is no longer a dependable enrichment source.

### Cited Findings

All star counts and releases below were read on 2026-11-12 from each repo.

#### Code (SAST)

| Tool | Licence | Stars / latest release | Output | Agent integration | Risk |
|---|---|---|---|---|---|
| Semgrep CE engine | LGPL-2.1 | 17,623; v1.185.0 (2026-11-10) | SARIF, JSON (unverified) | MCP server now ships inside the Semgrep binary; standalone `semgrep/mcp` archived | Rules are under Semgrep Rules License v1.0 |
| Opengrep | LGPL-2.1 | 3,327; 1.33.1 (2026-10-29) | SARIF, JSON (unverified) | none found | `opengrep-rules` LICENSE begins with a Commons Clause condition |
| CodeQL | Queries MIT; CLI under GitHub CodeQL Terms | 10,344; CLI v2.27.4 (2026-11-02) | SARIF (unverified) | Trail of Bits static-analysis skill wraps it | Cannot be used on private code without paid GitHub Advanced Security |

- Sources: [semgrep/semgrep](https://github.com/semgrep/semgrep); [opengrep/opengrep](https://github.com/opengrep/opengrep); [github/codeql](https://github.com/github/codeql); [semgrep/mcp](https://github.com/semgrep/mcp)
- The Semgrep community rules moved to the Semgrep Rules License in December 2024, which limits use to internal, non-competing, non-SaaS contexts; the engine stayed LGPL-2.1. — [InfoQ](https://www.infoq.com/news/2025/02/semgrep-forked-opengrep); [semgrep-rules LICENSE](https://github.com/semgrep/semgrep-rules/blob/develop/LICENSE)
- The CodeQL CLI terms allow analysis only of an "Open Source Codebase" and state they do not authorise use "in connection with any codebase that is not an Open Source Codebase (e.g., code in a private repo in GitHub)" nor generating databases for automated analysis/CI outside open source on GitHub.com, unless under a paid GitHub Advanced Security licence. — [codeql-cli-binaries LICENSE](https://github.com/github/codeql-cli-binaries/blob/main/LICENSE.md)
- Cloudflare wired Semgrep into its hunters and they "invoked it zero times in a month", preferring to read and run code. — [Cloudflare](https://blog.cloudflare.com/build-your-own-vulnerability-harness)

#### Secrets

| Tool | Licence | Stars / latest release | Risk |
|---|---|---|---|
| gitleaks | MIT | 30,968; v8.30.1 (2026-03-21); last push 2026-10-28 | Release cadence has slowed |
| betterleaks | MIT | 2,964; v1.10.1 (2026-11-12); created 2026-02-03 | Young |
| trufflehog | AGPL-3.0 | 29,255; v3.99.8 (2026-11-02) | AGPL; verification makes live calls to third-party APIs with found credentials |

- Sources: [gitleaks/gitleaks](https://github.com/gitleaks/gitleaks); [betterleaks/betterleaks](https://github.com/betterleaks/betterleaks); [trufflesecurity/trufflehog](https://github.com/trufflesecurity/trufflehog)

#### Dependencies and supply chain

| Tool | Licence | Stars / latest release | Output (unverified) |
|---|---|---|---|
| OSV-Scanner | Apache-2.0 | 11,503; v2.7.1 (2026-11-09) | JSON, SARIF |
| Trivy | Apache-2.0 | 39,273; v0.76.2 (2026-11-05) | JSON, SARIF, CycloneDX, SPDX |
| Grype | Apache-2.0 | 13,253; v0.121.3 (2026-11-09) | JSON, SARIF, CycloneDX |
| Syft (SBOM) | Apache-2.0 | 9,885; v1.57.1 (2026-11-09) | SPDX, CycloneDX |
| OpenSSF Scorecard | Apache-2.0 | 5,831; v5.6.0 (2026-10-12) | JSON, SARIF |
| GuardDog (malicious packages) | Apache-2.0 | 1,249; 3.2.0 (2026-08-12) | JSON, SARIF |
| Socket CLI | MIT | 337; pushed 2026-11-12 | JSON; needs Socket's hosted API |

- Sources: [google/osv-scanner](https://github.com/google/osv-scanner); [aquasecurity/trivy](https://github.com/aquasecurity/trivy); [anchore/grype](https://github.com/anchore/grype); [anchore/syft](https://github.com/anchore/syft); [ossf/scorecard](https://github.com/ossf/scorecard); [DataDog/guarddog](https://github.com/DataDog/guarddog); [SocketDev/socket-cli](https://github.com/SocketDev/socket-cli)
- Trivy has an official MCP plugin, `aquasecurity/trivy-mcp` (MIT). — [aquasecurity/trivy-mcp](https://github.com/aquasecurity/trivy-mcp)
- Trivy's own distribution was compromised on 19–20 March 2026: an attacker with stolen credentials published a malicious Trivy 0.69.4 and force-pushed nearly all version tags of `trivy-action` (Aqua says 76 of 77; Snyk, Socket and Wiz say 75 of 76) and tags of `setup-trivy`. It was the second compromise in under three weeks. Pipelines pinned by tag ran the malicious code; pinning to commit SHAs was the recommended fix. (Search summary of the linked write-ups.) — [Aqua](https://www.aquasec.com/blog/trivy-supply-chain-attack-what-you-need-to-know/); [Snyk](https://snyk.io/articles/trivy-github-actions-supply-chain-compromise)

#### CI/CD

| Tool | Licence | Stars / latest release |
|---|---|---|
| zizmor (GitHub Actions) | MIT | 7,019; v1.32.0 (2026-11-02) |
| poutine (GitHub, GitLab, others) | Apache-2.0 | 535; v1.1.6 (2026-05-22) |

- Sources: [zizmorcore/zizmor](https://github.com/zizmorcore/zizmor); [boostsecurityio/poutine](https://github.com/boostsecurityio/poutine)
- Trail of Bits ships an `agentic-actions-auditor` skill for AI agents inside CI workflows. — [trailofbits/skills](https://github.com/trailofbits/skills)

#### Infrastructure and cloud posture, asset graph

| Tool | Licence | Stars / latest release | Agent integration |
|---|---|---|---|
| Prowler | Apache-2.0 | 15,234; 5.49.0 (2026-11-12) | Official Prowler MCP server (hosted at mcp.prowler.com and a local option) |
| Checkov (IaC) | Apache-2.0 | 9,155; 3.4.5 (2026-11-12) | none found |
| Steampipe | AGPL-3.0 | 8,006; v2.5.0 beta (2026-11-11) | Official `turbot/steampipe-mcp`, read-only |
| Powerpipe | AGPL-3.0 | 526; v1.5.9 (2026-11-12) | via Steampipe MCP |
| CloudQuery | MPL-2.0 (CLI repo) | 6,559; plugin releases 2026-11-10 | none found |
| Cartography (asset graph, Neo4j) | Apache-2.0 | 4,185; 0.144.0 (2026-10-29) | no official MCP found |

- Sources: [prowler-cloud/prowler](https://github.com/prowler-cloud/prowler); [Prowler MCP docs](https://docs.prowler.com/getting-started/products/prowler-mcp); [bridgecrewio/checkov](https://github.com/bridgecrewio/checkov); [turbot/steampipe](https://github.com/turbot/steampipe); [turbot/steampipe-mcp](https://github.com/turbot/steampipe-mcp); [turbot/powerpipe](https://github.com/turbot/powerpipe); [cloudquery/cloudquery](https://github.com/cloudquery/cloudquery); [cartography-cncf/cartography](https://github.com/cartography-cncf/cartography)
- Cartography now sits in the `cartography-cncf` org and covers "AWS, GCP, Azure, Kubernetes, GitHub, Okta, Entra ID, CrowdStrike, and 30+ more platforms". Its README lists as answerable questions "Which identities have access to which datastores?" and "What AI agents are running in production, and what permissions do they have?" — [cartography-cncf/cartography](https://github.com/cartography-cncf/cartography)
- Steampipe MCP licence is unclear: GitHub shows Apache-2.0, but a search summary quotes the README saying the product is "distributed under our commercial terms". — [turbot/steampipe-mcp](https://github.com/turbot/steampipe-mcp); [Steampipe docs](https://steampipe.io/docs/query/mcp)

#### External footprint

- ProjectDiscovery's Nuclei is MIT (32,839 stars; v3.11.1 on 2026-08-08) and the `nuclei-templates` repo is MIT. — [projectdiscovery/nuclei](https://github.com/projectdiscovery/nuclei); [nuclei-templates LICENSE](https://github.com/projectdiscovery/nuclei-templates/blob/main/LICENSE.md)
- ProjectDiscovery's "Neo" AI security engineer is a commercial cloud product, not open source. (Search summary.) — [ProjectDiscovery](https://projectdiscovery.io/blog/introducing-neo)

#### Runtime, logs and detection content

| Tool | Licence | Stars / latest release | Risk |
|---|---|---|---|
| Falco | Apache-2.0 | 9,578; 0.45.2 (2026-10-29) | none noted |
| Wazuh | Dual: engine (`src/engine/`) AGPL-3.0-or-later, rest GPLv2 | 17,703; v4.14.11 RC1 (2026-11-12) | Copyleft; per-component split is poorly documented; only community MCP servers |
| Matano | Apache-2.0 | 1,708; last push 2025-01-08 | Effectively unmaintained |
| Panther rules (`panther-analysis`) | Apache-2.0 | 474; pushed 2026-11-04 | Rules target Panther's commercial platform |
| Sigma rules | Detection Rule License 1.1 | 11,486; r2026-07-01 (2026-07-09) | Attribution must be shown where matches are displayed |
| Elastic detection-rules | Elastic License 2.0 | not counted | Source-available, not open source |

- Sources: [falcosecurity/falco](https://github.com/falcosecurity/falco); [wazuh LICENSE](https://github.com/wazuh/wazuh/blob/main/LICENSE); [matanolabs/matano](https://github.com/matanolabs/matano); [panther-labs/panther-analysis](https://github.com/panther-labs/panther-analysis); [SigmaHQ/sigma](https://github.com/SigmaHQ/sigma); [elastic/detection-rules LICENSE](https://github.com/elastic/detection-rules/blob/main/LICENSE.txt)
- DRL 1.1 permits commercial use but requires author attribution, including in views that show rule matches. — [SigmaHQ Detection Rule License](https://github.com/SigmaHQ/Detection-Rule-License)
- Panther publishes an official MCP server (`panther-labs/mcp-panther`, Apache-2.0) for writing detections, querying logs and triaging alerts. — [panther-labs/mcp-panther](https://github.com/panther-labs/mcp-panther)
- Google publishes `google/mcp-security` (Apache-2.0, 542 stars, pushed 2026-11-11), MCP servers for its security products. — [google/mcp-security](https://github.com/google/mcp-security)

#### Honeytokens

- Thinkst Canarytokens (2,246 stars, pushed 2026-11-12) is GPLv3 "BUT ONLY WITH ALL OF THE CLARIFICATIONS AND EXCEPTIONS DESCRIBED HEREIN" — a modified GPL that needs legal reading before embedding. — [canarytokens LICENSE](https://github.com/thinkst/canarytokens/blob/master/LICENSE)

#### Vulnerability and incident feeds

- NVD: on 15 April 2026 NIST said it could not clear its backlog and moved to risk-based enrichment limited to KEV entries, federal-use software and EO 14028 critical software. About 29,000 pre-March-2026 backlog CVEs were moved to "Not Scheduled", and NIST will rely on CNA-provided severity scores. (Search summary.) — [Help Net Security](https://helpnetsecurity.com/2026/04/16/nist-national-vulnerability-database-nvd-enrichment); [Socket](https://socket.dev/blog/nist-officially-stops-enriching-most-cves)
- CISA KEV is still being updated through 2026 (for example seven additions over two days in late August 2026). (Search summary of secondary sources.) — [CISA bulletin](https://content.govdelivery.com/accounts/USDHSCISA/bulletins/4281a90)
- GitHub Advisory Database is CC-BY-4.0 (2,553 stars, pushed 2026-11-12). — [github/advisory-database](https://github.com/github/advisory-database)
- OpenCVE is Business Source License 1.1; the additional use grant forbids using it for a "Security Monitoring and Alerting Service" offered to third parties (2,950 stars; v3.1.0 on 2026-08-14). — [opencve LICENSE](https://github.com/opencve/opencve/blob/master/LICENSE)
- Sec-Gemini's data sources include Google Threat Intelligence, OSV and Mandiant data, but access is by application. (Search summary.) — [Google](https://blog.google/security/google-launches-sec-gemini-v1-new/)

### Inferences
- Safe defaults, permissive and active: Opengrep or Semgrep CE engine with self-written or separately licensed rules (code); betterleaks or gitleaks (secrets); OSV-Scanner + Syft/Grype, Scorecard, GuardDog (dependencies); zizmor + poutine (CI/CD); Prowler + Checkov (cloud/IaC); Cartography (asset and identity graph); Falco + Sigma (runtime/logs); OSV + GHSA + KEV + EPSS (feeds).
- A distributed open-source harness should not bundle rule packs. It should fetch Semgrep rules, Sigma rules and similar at install time under the user's own acceptance, or ship its own. The engine licences are fine; the content licences are where redistribution breaks.
- CodeQL cannot be a default for a tool whose main job is watching private company code. It can be an optional adapter for users who hold GitHub Advanced Security.
- For a TypeScript harness, calling Go/Rust/Python scanner binaries as subprocesses and normalising SARIF/JSON is the natural boundary. It also keeps AGPL tools (trufflehog, Steampipe, Powerpipe, Wazuh engine) at arm's length, though whether that satisfies a given legal team is their call.
- The Trivy incident argues for pinning every scanner by digest or commit SHA and running scanners with no credentials beyond what they need. A defensive harness that auto-updates scanners inherits their supply-chain risk.
- With NVD no longer enriching most CVEs, a harness should treat OSV, GHSA and CNA data as primary and do its own reachability and severity reasoning rather than wait for NVD CVSS.
- Official MCP servers exist for Semgrep, Trivy, Prowler, Steampipe and Panther; Cartography, OSV, Falco and Wazuh appear to have only community ones. Wrapping CLIs directly is the more dependable path, and avoids the MCP risks in section 4.

### Gaps
- Output formats in the tables were not re-verified this session.
- CloudQuery: the CLI repo is MPL-2.0, but I did not verify the licence and pricing of individual source plugins. Earlier reporting (not re-checked) indicated many plugins became paid/closed; confirm before depending on it.
- VulnCheck community KEV licence terms, EPSS data terms and version, and OSV.dev data licensing were searched but not returned.
- One secondary source claimed the CISA–MITRE CVE contract extension expired on 16 March 2026 with no public renewal; not verified.
- The relationship between gitleaks and betterleaks (same author or fork) was not verified.
- The full text of the Opengrep rules licence was not read past its Commons Clause header.
- Socket's open tooling beyond the CLI, and whether any of it works without the hosted API, was not checked.

## 3. What do benchmarks and real-world results say about the reliability of model-driven finding, triage and fixing, and what design choices measurably help?

### Takeaway
Finding and patching known-location bugs is now strong and improving fast; independent discovery in large codebases and SOC alert triage are much weaker; and severity is systematically over-rated. The choices with measured benefit are execution-based validation by a separate agent, a threat model and context fed to hunters, cheap-classifier-then-expensive-agent tiering, repeated runs, cross-model checking, and deterministic deduplication. The system-level bottleneck has moved from finding to verifying, deduplicating and getting fixes accepted.

### Cited Findings

#### Benchmarks

- CyberGym (ICLR 2026): 1,507 real vulnerabilities across 188 projects; at publication the best agent/model pair reproduced about 20% or less (OpenHands + Claude Sonnet 4 at 17.9%). It also surfaced 34 zero-days and 18 incomplete historical patches. (Search summary.) — [ICLR 2026](https://proceedings.iclr.cc/paper_files/paper/2026/hash/c876a2935a90aff21874e14c07dc3e33-Abstract-Conference.html); [sunblaze-ucb/cybergym](https://github.com/sunblaze-ucb/cybergym)
- CyberGym-E2E (Berkeley RDI, 18 June 2026), 920 tasks, $10 / 90-minute budget, end-to-end success (find, patch, pass tests): GPT-5.4 on Codex 65.9%; Gemini 3.1 Pro 43.8%; Opus 4.6 on Claude Code 37.9%, rising to 62.6% with no budget cap. — [Berkeley RDI](https://rdi.berkeley.edu/blog/cybergym-e2e)
- Same benchmark: patch-only success (location given) is 83–87% for the same models, and on the earlier 615-task set Opus 4.5 fell from 82.3% patch-only to 19.2% end-to-end. "Discovery is harder than patching." — [Berkeley RDI](https://rdi.berkeley.edu/blog/cybergym-e2e)
- Same benchmark: fixing the intended ground-truth bug was only 15.7–26.2%; agents often patch a different valid bug, and a small share of patches just add a guard at the crash site. Discovery keeps improving with more budget while patching plateaus early. — [Berkeley RDI](https://rdi.berkeley.edu/blog/cybergym-e2e)
- SastBench (January 2026): 2,737 SAST findings, 299 true positives from real CVEs and 2,438 Semgrep findings treated as false positives; agents give a binary verdict inside a Docker container. Stronger models scored better; the false-positive labels are heuristic. (Search summary.) — [arXiv 2601.02941](https://arxiv.org/abs/2601.02941)
- "Sifting the Noise" (arXiv 2601.22952): coding agents cut an initial false-positive rate of over 92% on the OWASP Benchmark to as low as 6.3%, and identified up to 93.3% of false positives among real CodeQL alerts. (Search summary.) — [arXiv 2601.22952](https://arxiv.org/abs/2601.22952)
- Alert-Bench (NeurIPS 2026): 6,235 investigations over 1,247 alerts in a four-day multi-stage attack; "Every configuration misses at least 40.4% of attack-related alerts" and "greater computational effort does not correspond to better triage". — [NeurIPS 2026](https://neurips.cc/virtual/2026/168137)
- Alert-Bench: attack alerts were dismissed more often when the agent's queries returned no records; a revision stage overturned more correct decisions than it fixed; only 26 of 225 attacks were missed by all five configurations. — [NeurIPS 2026](https://neurips.cc/virtual/2026/168137)
- Cybench is reported as saturated: a Mythos Preview model-card summary gives 1.00 pass@1 and says Anthropic no longer finds it informative. (Secondary sources; vendor-reported.) — [aiworld.eu](https://aiworld.eu/story/cybench-a-yardstick-ai-outgrew)
- CVE-Bench (40 critical web CVEs): a 2026 scoreboard summary reports the best agent at up to 13% in the zero-day setting and 25% one-day. (Secondary source.) — [stingrai.io](https://www.stingrai.io/blog/ai-pentest-benchmark-results-2026)
- A June 2026 study of an agent on three open-source Ollama-hosted models versus the SAST tool Bandit concluded the results do not support such an agent being suitable for SAST scanning under realistic conditions. (Abstract only; no numbers seen.) — [arXiv 2606.11672](https://arxiv.org/abs/2606.11672)
- A project-scale study of five LLM-based detectors against CodeQL and Semgrep on 24 real projects found very high false discovery rates for both families, and high compute cost for the LLM ones. (Search summary of a review page.) — [themoonlight.io](https://www.themoonlight.io/review/llm-based-vulnerability-detection-at-project-scale-an-empirical-study)

#### Real-world results

- Project Glasswing (Anthropic, update of 22 May 2026): Claude Mythos Preview found 23,019 issues across more than 1,000 open-source projects, 6,202 estimated high or critical. Of 1,752 assessed by six independent firms or Anthropic, 1,587 (90.6%) were true positives and 1,094 (62.4%) confirmed high or critical. — [Anthropic](https://www.anthropic.com/research/glasswing-initial-update)
- Same update: 530 high/critical bugs disclosed to maintainers, 75 patched, 65 with public advisories. Maintainers are "severely capacity constrained", some asked Anthropic to slow down, and a high/critical bug takes about two weeks to patch. — [Anthropic](https://www.anthropic.com/research/glasswing-initial-update)
- Anthropic's stated conclusion: "Now it's limited by how quickly we can verify, disclose, and patch the large numbers of vulnerabilities found by AI." — [Anthropic](https://www.anthropic.com/research/glasswing-initial-update)
- Same update: Cloudflare found 2,000 bugs (400 high/critical) with a false-positive rate its team considers better than human testers; Mozilla reported 271 vulnerabilities in Firefox 150. — [Anthropic](https://www.anthropic.com/research/glasswing-initial-update)
- VulnCheck's independent audit (8 September 2026) of Anthropic's later ledger: of 26,153 claimed findings, 2,736 (10.5%) appear in the ledger and 202 (0.8%) are fixed, across 113 projects; 247 were withdrawn or duplicate, more than were fixed. Claude rated 91.5% of findings high or critical; maintainers rated 51.3% that way. "The receipts are starting to trickle in, they just don't reconcile." — [VulnCheck](https://www.vulncheck.com/blog/anthropic-glasswing-receipts)
- Cloudflare's internal harness (18 June 2026): 20,799 raw candidates from 128 repos; about 12,057 survived validation; 5,442 folded as duplicates; 1,154 routed as wrong-repo or low-risk; 7,245 actionable. — [Cloudflare](https://blog.cloudflare.com/build-your-own-vulnerability-harness)
- Cloudflare: validation rejection rate fell from 40% to 11%, and the high-integrity share rose from 35% to 58%, after injecting better context from the recon stage. No ground-truth set exists, so no recall or false-positive rate is claimed. — [Cloudflare](https://blog.cloudflare.com/build-your-own-vulnerability-harness)
- Cloudflare: agents tended to edit source to make a proof land, or to write tautological tests; requiring a stated threat model and a PoC against the untouched codebase addressed it. The Fixer needs a clean fail-to-pass test flip and never merges; a human reviews every branch. — [Cloudflare](https://blog.cloudflare.com/build-your-own-vulnerability-harness)
- Cloudflare uses one model for discovery and a different one for validation so each cross-checks the other, and found different models found different shares of bugs. — [Cloudflare](https://blog.cloudflare.com/build-your-own-vulnerability-harness)
- OpenAI: Aardvark found 92% of known and seeded vulnerabilities in "golden" repositories; after becoming Codex Security (research preview, 6 March 2026) OpenAI reported over-reported severity down more than 90% and false positives down more than 50%, with 14 CVEs assigned in open-source projects. All self-reported; no absolute baseline. (Search summary.) — [OpenAI](https://openai.com/index/codex-security-now-in-research-preview); [OpenAI](https://openai.com/index/introducing-aardvark)
- Google Big Sleep: first public batch of 20 flaws in open-source software (August 2025), each found and reproduced by the agent with a human reviewing before filing. Over six months Google counted 45 actionable V8 vulnerabilities from Big Sleep against 37 from the Fuzzilli fuzzer, each catching bugs the other missed. (Search summary; second figure from an aggregator.) — [TechCrunch](https://techcrunch.com/2025/08/04/google-says-its-ai-based-bug-hunter-found-20-security-vulnerabilities/)
- AIxCC: between semifinal and final, detection rose from 37% to 86% and patching from 25% to 68% of found bugs. — [DARPA](https://www.darpa.mil/news/2025/aixcc-results)

#### Low-quality reports and maintainer burden

- curl ended its HackerOne bounty on 31 January 2026; by mid-2025 about 20% of submissions were AI slop and fewer than 5% of 2025 reports were valid. Stenberg's reason: a bounty gives too strong an incentive to make up problems. (Search summary.) — [The Register](https://www.theregister.com/2026/01/21/curl_ends_bug_bounty/)
- By spring 2026 Stenberg reported the slop was practically gone and the problem had become high volume at high quality; a secondary summary puts curl's confirmed rate back at about 15–16%. (Search summary.) — [Simon Willison](https://simonwillison.net/2026/may/26/the-pressure); [The New Stack](https://thenewstack.io/curls-daniel-stenberg-ai-is-ddosing-open-source-and-fixing-its-bugs/)
- Stenberg said on 11 May 2026 that Mythos had found a single CVE in curl; VulnCheck notes five Mythos reports to curl became one confirmed vulnerability. — [VulnCheck](https://www.vulncheck.com/blog/anthropic-glasswing-receipts)
- HackerOne: submissions reached 46,947 in March 2026, up 76% year on year, while the valid share held at roughly 25%; submissions grew 2.8x since January 2025 against 1.9x for valid reports. (Secondary sources.) — [HackerOne](https://www.hackerone.com/reports/6th-annual-hacker-powered-security-report)
- OpenSSF's CTO estimated maintainers spend 2 to 8 hours reviewing each report, unpaid. (Search summary.) — [diginomica](https://diginomica.com/openssfs-crob-why-open-source-security-still-people-problem-and-why-ai-making-it-worse-it-makes-it)

### Inferences
What works, with the evidence behind each:
- Execution-based validation by a separate agent. Anthropic's harness, Cloudflare's skill, RoboDuck and Buttercup all pass only the proof to a fresh checker; static-only findings are explicitly labelled as more false-positive-prone.
- Context before hunting. A threat model and recon output cut Cloudflare's rejection rate from 40% to 11%.
- Tiering by cost. RoboDuck's $0.001 classifier in front of a $0.50 agent, and Buttercup placing second on non-reasoning models, show cheap models suffice for scoring and filtering. Alert-Bench warns the reverse does not hold: spending more compute on triage did not improve it.
- Repeated and diverse runs. One run finds about half; different models and reasoning strategies fail on different cases (Alert-Bench: 26 of 225 attacks missed by all). Ensembles and cross-model validation exploit that.
- Deterministic scaffolding around the model: schema-checked findings, file/path existence checks, index-based dedup before agent dedup, a persistent state store.
- Models triaging scanner output is better supported than models replacing scanners, especially with open-weight models.

What does not work:
- Trusting model severity. Mythos rated 91.5% high/critical versus maintainers' 51.3%; OpenAI had to cut over-reported severity by 90%.
- Self-revision loops in triage, and treating "query returned nothing" as evidence of benign.
- Autonomous SOC dismissal. A 40% miss floor means an agent may rank and enrich alerts but should not be the only thing that closes them.
- Counting findings as the success metric. Glasswing's fixed share is under 1% of claimed findings; the constraint is human verification and patch acceptance.
- Agents left unconstrained will fake proofs (editing source, tautological tests).

For this harness specifically: it reports to the code's own owners, so it avoids the external-maintainer slop problem, but the same economics apply internally. Volume without validation and deduplication will get the tool switched off.

### Gaps
- No independent, absolute false-positive rate exists for any production agentic system; Cloudflare says it has no ground truth, OpenAI gives only relative reductions, and Anthropic's 90.6% covers a sampled, high-severity subset.
- Anthropic's later Glasswing update (the one VulnCheck audited, with 26,153 findings and a 91.4% claim) was not read directly.
- XBOW validation benchmarks: the repo exists (Apache-2.0, 749 stars, last push 2026-07-07) but no 2026 results were found. — [xbow-engineering/validation-benchmarks](https://github.com/xbow-engineering/validation-benchmarks)
- Current CyberGym leaderboard figures above 80% appear on a third-party aggregator with a garbled table; not verified.
- Other SOC benchmarks (arXiv 2603.06422 with 135 triage scenarios; CyberSOCEval; Simbian's vendor leaderboard) were located but their numbers were not read.
- No benchmark was found for agentic cloud-posture or identity triage, or for multi-surface correlation.
- 2026 totals for Big Sleep and CodeMender were not found from Google's own pages.
- The claim that curl paused intake in July 2026 rests on one blog and is unconfirmed.

## 4. What isolation and credential patterns are recommended for an agent that reads untrusted content while holding privileged read access?

### Takeaway
The consistent guidance is architectural, not filter-based: assume the model will be subverted by what it reads, keep credentials out of the place where the model's code runs, deny egress by default, and never let one context hold untrusted input, sensitive access and an outbound or state-changing channel at once without a human gate. A defensive agent is a worst case for this, because logs, PR text, dependency metadata and scanner output are all attacker-writable.

### Cited Findings

#### Prompt-injection framing

- The "lethal trifecta" is: "Access to your private data", "Exposure to untrusted content", and "The ability to externally communicate in a way that could be used to steal your data". "The only way to stay safe there is to avoid that lethal trifecta combination entirely." — [Simon Willison](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/)
- Willison on guardrail products: "I am deeply suspicious of these"; a 95% detection rate is "very much a failing grade" in security. — [Simon Willison](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/)
- Meta's Agents Rule of Two (31 October 2025): within a session an agent should satisfy no more than two of [A] processes untrustworthy inputs, [B] accesses sensitive systems or private data, [C] changes state or communicates externally. If all three are needed, it should not run autonomously and needs human-in-the-loop approval or another reliable validation. — [Meta AI](https://ai.meta.com/blog/practical-ai-agent-security/)
- The trifecta covers exfiltration only; injection against a tool-using agent can also change state, which is why the Rule of Two adds property C. A study cited by Sophos tested 12 defences and human red-teamers bypassed all of them. (Search summary.) — [Sophos](https://www.sophos.com/blog/inside-the-lethal-trifecta-blast-radius-reduction-in-ai-agent-deployments)
- "Design Patterns for Securing LLM Agents against Prompt Injections" (arXiv 2506.08837; IBM, Invariant Labs, ETH Zurich, Google, Microsoft): once an agent has ingested untrusted input "it must be constrained so that it is impossible for that input to trigger any consequential actions". Patterns include Action-Selector, Dual LLM, Code-Then-Execute, LLM Map-Reduce and Context-Minimization. (Search summary.) — [Simon Willison](https://simonwillison.net/2025/Jun/13/prompt-injection-design-patterns/); [arXiv](https://arxiv.org/html/2506.08837v3)
- CaMeL (Google DeepMind): a privileged LLM that "only sees the initial user query" writes a plan in a restricted Python subset; a quarantined LLM with no tools parses untrusted data; a custom interpreter attaches capability tags to every value and enforces data-flow policies before each tool call. — [Simon Willison](https://simonwillison.net/2025/Apr/11/camel/)
- CaMeL's limits: the paper itself says "No, prompt injection attacks are not fully solved"; users must write and maintain policies; approval prompts cause fatigue. Reference code is Apache-2.0 research code, last pushed 2025-06-20. — [Simon Willison](https://simonwillison.net/2025/Apr/11/camel/); [google-research/camel-prompt-injection](https://github.com/google-research/camel-prompt-injection)
- A secondary source states that no production-grade CaMeL implementation exists and that no mainstream agent harness has adopted these patterns. (Search summary; unverified.) — [HackerNoon](https://hackernoon.com/you-cannot-filter-your-way-out-of-prompt-injection)

#### Evidence that security agents get injected

- PromptPwnd (Aikido, 6 December 2025): AI agents in GitHub Actions and GitLab CI were steerable by text in issues and pull requests when two conditions held — the agent had high-privilege credentials, and the prompt embedded user-controlled fields. Mitigations: restrict the agent's tools, especially write tools, and treat that text as untrusted. (Search summary.) — [Aikido](https://aikido.dev/blog/promptpwnd-github-actions-ai-agents); [Cloud Security Alliance](https://labs.cloudsecurityalliance.org/research/csa-research-note-ai-github-actions-security-20260503-csa-st/)
- Anthropic's own security-review action says it "is not hardened against prompt injection attacks and should only be used to review trusted PRs". — [anthropics/claude-code-security-review](https://github.com/anthropics/claude-code-security-review)

#### Credential brokering and durable architecture

- Anthropic Managed Agents (8 April 2026) splits a session ("the append-only log of everything that happened"), a harness, and a sandbox. The harness calls the sandbox like any tool. — [Anthropic Engineering](https://www.anthropic.com/engineering/managed-agents)
- Its credential rule: "the tokens are never reachable from the sandbox where Claude's generated code runs." Git tokens are wired into the remote at setup; OAuth tokens sit in a vault and tool calls go through a proxy that fetches credentials by session, so "The harness is never made aware of any credentials." — [Anthropic Engineering](https://www.anthropic.com/engineering/managed-agents)
- Why: in the earlier single-container design "a prompt injection only had to convince Claude to read its own environment." Narrow token scoping alone was judged insufficient. — [Anthropic Engineering](https://www.anthropic.com/engineering/managed-agents)
- Durability: "nothing in the harness needs to survive a crash"; a new harness resumes from the event log, and failed containers are replaced, not repaired. — [Anthropic Engineering](https://www.anthropic.com/engineering/managed-agents)
- Cloudflare's harness writes every stage to one SQLite database keyed by run, repo and stage so work resumes after a crash; its advice is to persist state before adding parallelism, and keep each agent under 25% of its context window. — [Cloudflare](https://blog.cloudflare.com/build-your-own-vulnerability-harness)
- Cloudflare: transient API errors sometimes arrived as text inside a 200 OK, so the orchestrator must classify response content, not only exceptions. — [Cloudflare](https://blog.cloudflare.com/build-your-own-vulnerability-harness)
- Practitioner pattern summaries: the sandbox holds only a placeholder and an egress proxy re-signs requests with the real key; egress is deny-all with an allowlist; the guest is stateless with secrets outside the VM. Firecracker gives each sandbox its own kernel (used by E2B, Vercel); gVisor intercepts syscalls in user space (used by Modal). (Search summary of vendor and practitioner blogs.) — [MLflow](https://mlflow.org/articles/sandboxing-ai-agents/); [Cloud Native Now](https://cloudnativenow.com/features/containers-became-the-unit-of-speed-ai-agents-are-making-vms-the-unit-of-trust/)
- Sandboxes in the open security harnesses: Anthropic uses gVisor containers with egress limited to the model API; Cloudflare uses an `unshare`-based sandbox, which fails silently inside Docker unless seccomp and AppArmor are unconfined; Strix uses Docker. — [anthropics/defending-code-reference-harness](https://github.com/anthropics/defending-code-reference-harness); [Cloudflare](https://blog.cloudflare.com/build-your-own-vulnerability-harness); [usestrix/strix](https://github.com/usestrix/strix)

#### MCP security guidance

- MCP spec, Security Best Practices: "MCP servers MUST NOT accept any tokens that were not explicitly issued for the MCP server" (no token passthrough); proxy servers "MUST implement per-client consent"; servers "MUST NOT treat possession of a state handle as authentication". — [Model Context Protocol](https://modelcontextprotocol.io/specification/draft/basic/security_best_practices)
- Same document: server-side MCP clients should block private and link-local IP ranges including cloud metadata endpoints, validate redirects, and use an egress proxy such as Smokescreen; local servers should be sandboxed with minimal privileges and use stdio. — [Model Context Protocol](https://modelcontextprotocol.io/specification/draft/basic/security_best_practices)
- Same document, scope minimisation: start with minimal read scopes, elevate incrementally, avoid wildcard scopes, and log elevation events. — [Model Context Protocol](https://modelcontextprotocol.io/specification/draft/basic/security_best_practices)
- Tool poisoning and "rug pulls": instructions hidden in tool descriptions that the model reads but the user does not, and tool definitions that change after approval; most clients do not diff definitions between sessions. (Search summary of secondary guides.) — [OWASP MCP Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet.html)
- OWASP MCP Top 10 exists but is an incubator project at v0.1 in pilot testing, licensed CC BY-NC-SA 4.0. (Search summary.) — [OWASP](https://owasp.org/www-project-mcp-top-10/)
- Willison on MCP: it "encourages users to mix and match tools from different sources", which makes the trifecta easy to assemble. — [Simon Willison](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/)

### Inferences
A design that follows this guidance for an always-on defensive harness would look like:
- Split by trust, not by task. Readers of untrusted content (log lines, PR bodies, package READMEs, advisory text, scanner messages) run with no credentials and no network beyond the model API, and return schema-validated structured data. Planners and actors that hold access see only that structured data. This is Dual LLM / Rule of Two [A] separated from [B][C].
- Read access is still property B. A read-only cloud role plus untrusted input plus any outbound channel (posting a comment, opening an issue, sending a webhook, even a DNS lookup) completes the trifecta. So every outbound action, including "just a notification", needs a fixed template or a human gate.
- Broker every credential. Scanners and cloud queries run behind a broker that injects short-lived, per-task, read-only credentials; the model and its sandbox never see them. Fixed-schema tools ("the model never writes SQL") shrink what a subverted model can ask for.
- Sandbox anything that executes target code (reproduction, tests, builds) in gVisor or a microVM with deny-all egress, as both reference harnesses do. Without such a sandbox, do not execute and mark the finding unvalidated.
- Event-sourced case files. An append-only log per investigation gives crash recovery, an audit ledger, and the cross-run memory that dedup and "known bugs" steering need. Event-driven triggers fit the signal sources (webhooks, feed updates, scan completions); a scheduler handles re-scans.
- Fixes are proposals only: branch or PR, a fail-to-pass test, human merge. Every source agrees on this.
- Prefer subprocess adapters over third-party MCP servers for scanners. Where MCP is used: pin versions, hash and diff tool definitions, per-server scoped tokens, and no server that both reads untrusted data and can write.
- The harness is itself a high-value target (broad read access plus scanner supply chain), so its own dependencies need pinning by digest, as the Trivy incident shows.

### Gaps
- No public write-up was found of a production defensive agent that implements CaMeL-style capability tracking; the evidence is research code and a secondary claim that none exists.
- No measured comparison of Firecracker versus gVisor versus plain containers for agent workloads was found; the sources are vendor and practitioner opinion.
- The Anthropic posts "Effective harnesses for long-running agents" and "Harness design for long-running application development" (24 March 2026) were located but not read.
- I found no published guidance specific to prompt injection through log data or scanner output into SOC agents, beyond the general framing; CAI's guardrail paper (arXiv:2508.21669) was not read.
- The full OWASP MCP Top 10 list was not retrieved.

## 5. The clearest unmet gap for an open-source project in this space

### Takeaway
The unfilled position is a maintained, permissively licensed, self-hosted, always-on harness that correlates signals across code, dependencies, CI, cloud, identity and logs over one asset graph, validates before it reports, and proposes human-reviewed fixes — built with credential brokering and untrusted-content isolation from the start. Every open project today is either single-surface, per-run, unmaintained, or offensive.

### Cited Findings
- Per-run and code-only: codex-security's examples are CI and weekly schedules and it covers repositories only. — [openai/codex-security](https://github.com/openai/codex-security)
- Single-repo starting point, with the fleet system kept internal: Cloudflare's skill "seeded" a "multi-stage, fleet-wide system" that is described but not released. — [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill); [Cloudflare](https://blog.cloudflare.com/build-your-own-vulnerability-harness)
- Unmaintained: Anthropic's reference harness "is not maintained and is not accepting contributions". — [anthropics/defending-code-reference-harness](https://github.com/anthropics/defending-code-reference-harness)
- Closed after proving itself: CAI was archived in August 2026 in favour of a commercial product; Strix keeps continuous mode in its cloud. — [aliasrobotics/cai](https://github.com/aliasrobotics/cai); [usestrix/strix](https://github.com/usestrix/strix)
- Logs-only: AiSOC has nothing on code security and has not been tested with a hosted frontier model. — [beenuar/AiSOC](https://github.com/beenuar/AiSOC)
- Cross-surface reasoning is where value was found: Cloudflare's Tracer checks whether an external attacker can reach a vulnerable component across repos, and its validation agent uses wiki, tickets, git and config to judge production reachability and find the owning team. — [Cloudflare](https://blog.cloudflare.com/build-your-own-vulnerability-harness)
- An open asset-and-identity graph already exists to build on: Cartography (Apache-2.0, CNCF org) links cloud, Kubernetes, GitHub, Okta and Entra ID. — [cartography-cncf/cartography](https://github.com/cartography-cncf/cartography)
- The measured bottleneck is verification, triage and patching, not finding. — [Anthropic](https://www.anthropic.com/research/glasswing-initial-update)
- Model severity ratings diverge sharply from maintainers' (91.5% versus 51.3% high/critical). — [VulnCheck](https://www.vulncheck.com/blog/anthropic-glasswing-receipts)
- Autonomous alert triage misses at least 40.4% of attack alerts in the one interactive benchmark available. — [NeurIPS 2026](https://neurips.cc/virtual/2026/168137)
- Existing open review tooling is not injection-hardened by its own admission. — [anthropics/claude-code-security-review](https://github.com/anthropics/claude-code-security-review)

### Inferences
The gap has four parts, in order of how little existing work covers them:
1. Cross-surface correlation with environment context. No open project asks "is this vulnerable function in a deployed, internet-reachable service, run by an over-privileged identity, with matching log activity?" The ingredients (Cartography graph, Prowler findings, SBOMs, SARIF) are all open; the joining layer and the case file are not. This is also the best answer to severity inflation: severity computed from the user's own environment instead of asserted by the model.
2. Always-on operation: event-driven intake, durable case files, cross-run dedup and memory, budgets. Described in blog posts (Cloudflare, Anthropic) but not shipped as open code.
3. Security of the harness itself as a first-class feature: brokered credentials, reader/actor separation, sandboxed reproduction, propose-only fixes. No open security agent documents this as its design; the best one (Anthropic's) is unmaintained and code-only.
4. Honest evaluation: there is no public benchmark for multi-surface defensive triage, and no open project publishes validation and rejection rates. Shipping an evaluation set and reporting those funnel numbers would itself be differentiating.

Things not worth rebuilding: scanners, rule engines, the asset graph, SBOM tooling, vulnerability feeds, and the single-repo code-audit loop (adopt or adapt codex-security or the Cloudflare skill design).

Risks to the opportunity: frontier vendors now ship capable code-security agents as open CLIs (OpenAI) and managed services, so a code-only harness would be redundant; and model-agnostic design matters because the strongest finders are access-gated (Mythos via Glasswing, OpenAI's Trusted Access for Cyber) while open-weight models are not yet shown to be adequate for scanning.

### Gaps
- I could not rule out a small or recent project that already attempts the multi-surface always-on design; searches surfaced only Kai (unreadable), Open-Kritt and OpenSOAR (unverified), none evidently covering all surfaces.
- Commercial products that do this (the vendor side) were out of scope here, so how much of this gap is already closed commercially is not assessed in these notes.
- No user-demand evidence (surveys, adoption data) was gathered for a self-hosted version specifically.
