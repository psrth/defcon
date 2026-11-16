# Cloud, identity and AI-security vendor landscape: product-design notes (state as of 12 November 2026)

Method note for the report writer: roughly 60 searches and page fetches. Most vendor detail is from vendor blogs, docs and press releases, so anything about capability, speed or accuracy is a VENDOR CLAIM unless marked independent. Where I only saw a fact in a search-result summary and did not open the page itself, the bullet says "(search summary)". Pricing is almost entirely non-public. Sections are ordered: (a) cloud, (b) identity, (c) security for AI, then standards, then cross-cutting patterns.

---

## A1. Wiz (Security Graph, Code/Cloud/Defend, Red Agent, Green Agent)

### Takeaway
Wiz builds one graph from cloud-API enumeration plus read-only disk snapshots, later enriched with an optional eBPF sensor, and treats a "toxic combination" as a graph query over exposure + vulnerability + identity + data. Its 2026 agents split cleanly into an attacker that proves exploitability (Red) and a fixer that finds root cause, owner and a line-level fix (Green), with humans approving through a workflow layer and the next scan acting as the verifier.

### Cited Findings
- Corporate status: Google completed its all-cash $32B acquisition of Wiz on 11 March 2026; Wiz keeps its brand and multi-cloud support. No conflicting reports found. — [Google Cloud press](https://www.googlecloudpresscorner.com/2026-03-11-Google-Completes-Acquisition-of-Wiz); [Cleary Gottlieb](https://www.clearygottlieb.com/news-and-insights/news-listing/google-completes-32-billion-acquisition-of-wiz); [SecurityWeek](https://www.securityweek.com/wiz-joins-google-cloud-as-landmark-acquisition-closes/amp/)
- Inventory, agentless half: an API connector enumerates resources; the workload scanner snapshots each instance's boot volume, mounts it read-only, scans it, and deletes the snapshot. Wiz needs IAM roles to create and delete snapshots (search summary of Google Cloud reference architecture). — [Google Cloud architecture doc](https://docs.cloud.google.com/architecture/partners/id-prioritize-security-risks-with-wiz)
- Toxic combinations: the graph is described as the mechanism that finds the most dangerous combinations of risk, which are raised as "Wiz Issues" that trigger alerts and remediation workflows. Wiz's own example: a vulnerable package on a publicly exposed workload with access to sensitive data. — [Google Cloud architecture doc](https://docs.cloud.google.com/architecture/partners/id-prioritize-security-risks-with-wiz); [Wiz remediation playbook](https://wiz.io/blog/wiz-remediation-playbook)
- Runtime half: the Wiz Runtime Sensor is a lightweight eBPF agent; runtime telemetry such as live network connections is layered into the graph so findings can be tied to validated attack paths. Wiz's own FAQ frames runtime as an extension of the agentless product. — [Wiz runtime signals blog](https://wiz.io/blog/runtime-signals-in-security-graph); [Wiz "is Wiz a runtime tool"](https://wiz.io/blog/is-wiz-a-runtime-security-tool)
- Independent description: SACR says Wiz was built on a graph model "from the database up to the UI", that attack-path analysis is now commoditised across the category, and that Wiz is still credited for customisable graph search. — [Software Analyst Cyber Research](https://softwareanalyst.substack.com/p/redefining-cnapp-a-complete-guide)
- Drift / change tracking: Wiz Audit History (GA) gives a continuous cross-cloud timeline of changes to resource configurations and findings, positioned for correlating a config change with a runtime event (search summary). Wiz academy material claims real-time drift detection but gives no mechanism. — [Wiz Audit History](https://wiz.io/it-it/blog/introducing-audit-history); [Wiz academy](https://www.wiz.io/academy/api-security/api-drift)
- Red Agent (attacker): scope is built from assets found by agentless disk analysis, cloud config, sensor data and exposed API specs; it aggregates endpoints from cloud APIs, Swagger/OpenAPI docs, the sensor and an AI crawler that reads client-side JavaScript to find shadow APIs. It reads specs to infer endpoint purpose, adapts to responses rather than replaying payload lists, chains multi-step sequences and attaches proof. Only High/Critical validated findings become Issues. APIs are the first target. — [Wiz Red Agent blog](https://www.wiz.io/blog/introducing-the-wiz-red-agent)
- Red Agent status conflict: the launch blog says public preview as of 22 April 2026 inside Wiz ASM; the Black Hat 2026 post says generally available (search summary). — [Wiz Red Agent blog](https://www.wiz.io/blog/introducing-the-wiz-red-agent); [Wiz at Black Hat 2026](https://www.wiz.io/blog/wiz-at-black-hat-2026)
- Red Agent numbers (vendor claims): "hundreds of critical, exploitable risks" across production environments; one full auth-bypass chain in a single scan of about 5 minutes. No detection or false-positive rates published. — [Wiz Red Agent blog](https://www.wiz.io/blog/introducing-the-wiz-red-agent)
- Green Agent (fixer): per Issue it reasons across the graph over runtime exposure, identity access and code-to-cloud mapping; checks whether the risk is actually exploitable; recommends either remediate or adjust severity; identifies the file and line responsible. — [Wiz Green Agent blog](https://www.wiz.io/blog/green-agent-agentic-remediation)
- Owner attribution: ownership signals are repository commit history, Wiz Project assignments, service catalogs, CMDB integrations, resource tags and cloud logs, producing a "Suggested Assignee" assignable in one click. — [Wiz Green Agent blog](https://www.wiz.io/blog/green-agent-agentic-remediation); [Wiz remediation playbook](https://wiz.io/blog/wiz-remediation-playbook)
- Fix delivery: code or Terraform change "down to the exact line", delivered as a one-click remediation action, a pull request, or a hand-off to a coding agent; the same context is exposed over API and the Wiz MCP server. Green Agent also uses historical remediation patterns and "CodeMender-derived Skills". — [Wiz Green Agent blog](https://www.wiz.io/blog/green-agent-agentic-remediation); [Wiz remediation playbook](https://wiz.io/blog/wiz-remediation-playbook)
- Trigger model: Workflows fire on a new Issue (filtered by severity, environment, subscription, resource type) or on a recurring schedule. — [Wiz remediation playbook](https://wiz.io/blog/wiz-remediation-playbook)
- Approval model: a workflow can send Green Agent's analysis to the owner in Slack and run the response action only after approval; on rejection it opens a Jira ticket. In the AI-led template a PR is opened only if the agent's verdict is "remediate". Developers still review and merge. — [Wiz remediation playbook](https://wiz.io/blog/wiz-remediation-playbook)
- Verification: the workflow verifies resolution from the next scan. — [Wiz remediation playbook](https://wiz.io/blog/wiz-remediation-playbook)
- Response actions (public preview): a catalogue of pre-built and custom actions described as revertible, versioned and executed with least privilege; teams pre-deploy actions so the agent can only surface what already exists. — [Wiz remediation playbook](https://wiz.io/blog/wiz-remediation-playbook)
- Outcome numbers (vendor-published customer testimonials): Fireblocks cut daily triage time by more than 70%; project44 reported 10x remediation velocity. Not independently verified. — [Wiz Green Agent blog](https://www.wiz.io/blog/green-agent-agentic-remediation)
- Pricing unit: per workload, quote-based. Third-party guides report an AWS Marketplace 12-month pack of 100 workloads at $24,000 (Essential) and $38,000 (Advanced); private offers differ. — [cipherssecurity pricing guide](https://cipherssecurity.com/wiz-pricing-2026-cnapp-cost-per-workload/); [wizpricing guide](https://wizpricing.pages.dev/pricing-model)
- Criticism: SACR reports customers feel Wiz's agent depth and runtime protection lag competitors and that pricing is less flexible for newer customers. Competitor ARMO argues agentless scanning cannot observe runtime behaviour; a third-party review calls agentless scanning point-in-time, so events between snapshots are missed until the next scan. Note the last two are interested or unvetted sources. — [SACR](https://softwareanalyst.substack.com/p/redefining-cnapp-a-complete-guide); [ARMO](https://www.armosec.io/armo-vs-wiz/)

### Inferences
- The reusable design is a division of labour: one component proves a finding is real, a second decides "fix or downgrade" and names an owner, a third (deterministic workflow) holds the approval gate, and a fourth (the ordinary scanner) confirms the fix. No single agent both proposes and verifies.
- "Adjust the severity" as a first-class agent output is worth copying: the agent is allowed to conclude that nothing should be done.
- Pre-deployed, revertible, versioned response actions mean the agent selects from a fixed menu instead of composing arbitrary changes.
- Owner attribution is a fusion of weak signals (commits, tags, CMDB, logs) rather than one authoritative field.

### Gaps
- Scan frequency, event-ingestion latency and the exact drift mechanism are in login-gated docs; not found.
- No published guardrails for Red Agent beyond "safe, context-aware" and asset-based scoping.
- Graph storage engine and query language not confirmed from a primary source in this pass.
- No independent accuracy data for either agent.

---

## A2. Orca Security

### Takeaway
Orca is the purest agentless design: it reads workload block storage out-of-band and loads everything into one "Unified Data Model", then scores attack paths by business impact. In 2026 it models each AI agent as an asset on those same paths.

### Cited Findings
- SideScanning (patented, vendor description): reads workload data directly from the cloud provider's block storage layer, out-of-band and read-only; no code runs in the customer workload. — [Orca solution brief](https://orca.security/wp-content/uploads/2024/09/Orca-Solution-Brief-Cloud-Security-202610.pdf); [AppSecSanta review](https://appsecsanta.com/orca-security)
- Unified Data Model: continuously maps every asset, configuration, identity, network path and data store across AWS, Azure, GCP, Alibaba, Oracle, Tencent into one model; a misconfigured IAM role, an unpatched CVE on the same workload and an internet-facing load balancer appear as one connected path, not three alerts. — [Orca Unified Data Model](https://orca.security/platform/unified-data-model/)
- Prioritisation: each attack path is scored on business impact from exploitability, internet accessibility, data sensitivity and regulatory exposure. Orca claims this narrows focus to 1-2% of findings (vendor claim, unverified). — [Orca Unified Data Model](https://orca.security/platform/unified-data-model/)
- AI agents: each agent is an asset linked to the models, data and permissions behind it; an over-privileged agent two hops from a production database ranks above a misconfigured agent with nothing nearby. AI bill of materials is built without installing anything. An AI reasoning layer and an MCP server sit on the same model. — [Orca AI agents brief](https://orca.security/wp-content/uploads/2026/08/Brief-Orca-AI-Agents-MCP-Assistant-v2.pdf)
- Independent: SACR describes the mechanism as reconstructing file systems from block storage via cloud APIs and calls the attack-path database "fast and unified", especially for non-container assets. — [SACR](https://softwareanalyst.substack.com/p/redefining-cnapp-a-complete-guide)
- Criticism (SACR): struggles with ephemeral workloads whose disks change constantly; some workloads have no accessible volume (certain NVMe-backed instances, RDS clusters); snapshot storage and transfer add hidden cloud cost; more false positives than agent-based tools on deeper threats; lack of an in-house agent is called its most immediate challenge. — [SACR](https://softwareanalyst.substack.com/p/redefining-cnapp-a-complete-guide)
- Pricing: described by third parties as per workload, single SKU; a Marketplace starter pack of about $7,000/month is reported (search summary, not vendor-confirmed). — [wizpricing alternatives guide](https://wizpricing.pages.dev/alternatives)
- Orca reports that a SACR report on "Unified Agentic Defense Platforms" recognised it for AI posture and agentless visibility; this is Orca's characterisation. — [Orca blog](https://orca.security/resources/blog/unified-agentic-defense-platforms-sacr-report/)

### Inferences
- Ranking an agent by graph distance to sensitive data, not by its own misconfiguration count, is a direct, cheap prioritisation rule an open-source inventory can copy.
- Out-of-band reading is the right default for a defensive agent's own collection: read-only, no code in the target.

### Gaps
- Scan cadence, drift mechanism, autonomy and approval model for Orca's AI agents: not found.
- No independent benchmark of the 1-2% claim.

---

## A3. Upwind

### Takeaway
Upwind starts from the opposite end: an eBPF sensor produces a live topology from observed traffic and process activity, and posture findings are prioritised by what actually runs and talks.

### Cited Findings
- Sensor (vendor): eBPF programs in the Linux kernel collect system calls, network events and process behaviour; listed capabilities are threat detection, process and memory instrumentation, file access, API inspection and vulnerability scanning; network visibility at layers 3, 4 and 7. — [Upwind eBPF post](https://www.upwind.io/feed/how-upwind-uses-ebpf-to-bring-real-time-security-to-cloud-native-environments)
- Topology: runtime data produces a "live map"; events are mapped to pod, service, namespace, cloud account or container image; traces persist after ephemeral containers are gone. A third-party write-up says the topology is generated from observed TCP/UDP flows, not from static Terraform-derived diagrams. — [Upwind eBPF post](https://www.upwind.io/feed/how-upwind-uses-ebpf-to-bring-real-time-security-to-cloud-native-environments); [Penligent deep dive](https://www.penligent.ai/hackinglabs/de/beyond-the-noise-a-technical-deep-dive-into-upwind-security-and-the-ebpf-runtime-revolution/)
- API security: reconstructs API calls from socket-level traffic without sidecars or proxies; tracks PCI/PII/PHI in flows and flags, for example, a service handling PHI with active internet egress. — [Upwind eBPF post](https://www.upwind.io/feed/how-upwind-uses-ebpf-to-bring-real-time-security-to-cloud-native-environments)
- Baselining: SACR says the agent learns baselines and flags anomalies such as unexpected library loads, strongest in container/Kubernetes; Upwind has since added agentless scanners. — [SACR](https://softwareanalyst.substack.com/p/redefining-cnapp-a-complete-guide)
- Overhead (vendor claims): average sensor CPU under 1% across customers, many nodes under 0.1%. SACR notes eBPF has no default performance standard so vendor overhead claims are hard to assess. — [Upwind eBPF post](https://www.upwind.io/feed/how-upwind-uses-ebpf-to-bring-real-time-security-to-cloud-native-environments); [SACR](https://softwareanalyst.substack.com/p/redefining-cnapp-a-complete-guide)
- Pricing unit: one workload per node regardless of container count; no public price. — [HackerNoon comparison](https://hackernoon.com/upwind-vs-wiz-comparing-pricing-runtime-security-and-ai-protection)
- Funding conflict: one report gives a $250M Series B at $1.5B valuation (January 2026); another cites $700M+ raised and $3.8B as of September 2026 (single source, uncorroborated). — [WebProNews](https://www.webpronews.com/upwinds-runtime-revolution-250m-fuels-1-5b-cloud-security-unicorn); [Monetizely](https://www.getmonetizely.com/companies/upwind2)

### Inferences
- "Observed topology beats declared topology" is the design lesson: an inventory built from what actually connects catches assets and dependencies nobody declared.
- Persisting records after the asset is gone matters for an always-on harness, since ephemeral things are where attribution is lost.

### Gaps
- Upwind's own page does not describe drift detection, attack-path scoring or any AI-agent autonomy model.

---

## A4. Sysdig (Falco, Sysdig Sage, runtime insights, headless platform)

### Takeaway
Sysdig's distinctive ideas are (1) drift defined concretely as "an executable that was not in the image", detectable and blockable, and (2) a 2026 "headless" turn where the product is exposed as CLI, MCP and skills for other people's coding agents instead of a dashboard.

### Cited Findings
- Runtime source: kernel-level instrumentation rooted in open-source Falco, which Sysdig created and donated to CNCF (graduated project). — [Sysdig headless launch coverage](https://techintelpro.com/news/ai/agentic-ai/sysdig-launches-headless-cloud-security-platform-for-ai-agents); [Sysdig platform page](https://sysdig.com/products/platform/)
- Container drift: the policy identifies binaries created, downloaded or modified after the container started; Falco rules watch file open/create events and chmod calls that make new executables; a "Block Prohibited Binary Execution" toggle prevents execution. Containers only, not hosts; the prevent action needs kernel 5.0+ and agent 13.2.0+ (search summary of docs). — [Sysdig drift control docs](https://docs.sysdig.com/en/docs/sysdig-secure/policies/threat-detect-policies/manage-policies/drift-control/); [Sysdig blog](https://sysdig.com/blog/preventing-runtime-attacks-drift-control)
- Sysdig Sage: introduced 2023 with a controller mediating between the user and several LLMs rather than a single stateless model; correlates vulnerability, compliance, permission and runtime telemetry; can tune Falco rules to the environment. Later framed as a team of specialised agents. — [Sysdig 2023 press release](https://www.sysdig.com/press-releases/sysdig-announces-revolutionary-generative-ai-defense-for-cloud-security); [Sysdig platform page](https://sysdig.com/products/platform/)
- Headless platform (May 2026): plug-ins, CLIs, MCP services and APIs plus expert-curated agent skills, for Claude Code, Codex and Cursor, with Slack coordination. Launch capabilities: vulnerability management (prioritise, generate fix, assign owner), posture management, runtime threat investigation with automated response, guided onboarding. — [Sysdig headless launch coverage](https://techintelpro.com/news/ai/agentic-ai/sysdig-launches-headless-cloud-security-platform-for-ai-agents); [Business Wire](https://www.businesswire.com/news/home/20260506348403/en/)
- Date discrepancy: the Business Wire URL is dated 6 May 2026; the secondary article says 8 May 2026. — same sources as above
- Approval model: only stated as "built-in trust boundaries ... every move remains auditable and governed"; no specific human gates described. — [Sysdig headless launch coverage](https://techintelpro.com/news/ai/agentic-ai/sysdig-launches-headless-cloud-security-platform-for-ai-agents)
- Numbers (vendor claims): attacks unfold in under 8 minutes; vulnerabilities weaponised within 10 hours of disclosure; "more than 60% of the Fortune 500". — [Sysdig headless launch coverage](https://techintelpro.com/news/ai/agentic-ai/sysdig-launches-headless-cloud-security-platform-for-ai-agents)
- Pricing unit: per host. Search results reported an AWS Marketplace figure of $72 per host per month with a 20-unit minimum and a conflicting $36 per host figure that may be a different product; I did not open the listing. — [Sysdig pricing page](https://sysdig.com/pricing)
- Criticism (SACR): Falco was ahead of its time but risks looking dated as eBPF tooling advances; Sysdig added agentless CSPM late. — [SACR](https://softwareanalyst.substack.com/p/redefining-cnapp-a-complete-guide)

### Inferences
- Immutable-baseline drift (compare running state to the declared artifact, alert or block on the delta) is the simplest drift definition to implement and explain.
- Headless delivery (skills + MCP + CLI) is the closest commercial precedent to an open-source harness; the unanswered question in Sysdig's material, what the agent may do without a human, is exactly the part a harness must specify.

### Gaps
- No detail on Sage's guardrails, autonomy levels or how agents call the data path. Sysdig's attack-path computation not found.

---

## A5. Cyera (DSPM, AI Guardian, Oasis acquisition)

### Takeaway
Cyera's design centre is data: classify what is sensitive without agents, then attach every data asset to the human, non-human and agent identities that can reach it. The Oasis deal is verified as announced; whether and when it closed is reported inconsistently.

### Cited Findings
- ACQUISITION VERIFICATION: Cyera announced on 28 July 2026 an agreement (described by KuppingerCole as a letter of intent, not yet closed) to buy Oasis Security for about $1B; Calcalist reported roughly $700M cash plus stock, split not officially disclosed. — [KuppingerCole](https://www.kuppingercole.com/blog/care/cyera-buys-its-way-into-identity); [Times of Israel](https://www.timesofisrael.com/cyera-to-acquire-israeli-ai-startup-oasis-security-in-1-billion-deal/); [Globes](https://en.globes.co.il/en/article-1001550634)
- Closing: an IT Brief UK article dated 8 September 2026 reports the deal complete; Signalbase lists 25 September 2026. Closing date is therefore uncertain but multiple sources treat it as closed by late September (search summary). — [IT Brief UK](https://itbrief.co.uk/story/cyera-completes-usd-1-billion-oasis-security-deal); [Signalbase](https://www.trysignalbase.com/news/acquisitions/oasis-security-acquired-by-cyera-acquisition)
- Other conflicts: one outlet says financial terms were not disclosed; outlets count it as Cyera's fifth or sixth acquisition, KuppingerCole as its third of 2026. Oasis is expected to run as an independent unit. — [SecurityWeek](https://www.securityweek.com/cyera-acquiring-oasis-security-in-1-billion-deal/amp/); [KuppingerCole](https://www.kuppingercole.com/blog/care/cyera-buys-its-way-into-identity)
- Architecture: agentless; discovery and classification done out-of-band using cloud-native APIs and snapshot reads (third-party description). Classification combines data type, identity, context and risk signals rather than static regex; 95%+ precision is a vendor figure. — [DSPM Software profile](https://dspmsoftware.pages.dev/vendors/cyera/); [Cyera DSPM](https://www.cyera.com/platform/dspm)
- Identity link: Cyera says it maps every data asset and activity to specific human, non-human and AI-agent identities; a reviewer notes entitlement depth depends on which identity sources are integrated. — [Cyera DSPM](https://www.cyera.com/platform/dspm); [rfp.wiki review](https://www.rfp.wiki/vendors/cyera)
- AI Guardian: AI-SPM (posture) plus AI Protect (runtime policy enforcement on prompts, using identity and intent), built on the DSPM data and identity context. Competitor Varonis characterises it as a browser extension plus basic discovery (competitor framing). — [Cyera AI Guardian](https://www.cyera.com/ai-guardian); [Varonis comparison](https://www.varonis.com/vs/cyera?hsLang=ja)
- Independent analysis of the deal: authorising an agent needs two halves usually in separate products, data sensitivity and identity context (which credential reaches the data, who owns it, should it exist). Risks: buyer mismatch (IAM teams vs data teams), independence delaying the unified control plane, overlap with Cyera's existing identity module, about 80x revenue valuation, shared investors (Accel, Cyberstarts), and an unsourced "nearly 500% NHI growth" claim. — [KuppingerCole](https://www.kuppingercole.com/blog/care/cyera-buys-its-way-into-identity)

### Inferences
- The question KuppingerCole isolates, "should this non-human identity read this record right now", is the join an inventory needs: credential record x data-sensitivity label.
- Sensitivity labels belong on the asset inventory itself so that credential risk can be scored by what the credential reaches.

### Gaps
- Scan cadence, pricing unit, and how AI Protect enforces at runtime: not found. No primary Cyera closing announcement was opened.

---

## B1. Okta (ISPM, ITDR, agent identities, Permiso acquisition)

### Takeaway
Okta's approach is to make the agent a first-class directory object, move its authorisation from individual apps to the identity provider via an open OAuth extension (Cross App Access), and add posture, discovery, owner assignment and a kill switch as a paid layer. The Permiso acquisition is verified and adds post-login detection.

### Cited Findings
- ACQUISITION VERIFICATION: Okta announced a definitive agreement to buy Permiso Security on 30 July 2026; an Okta newsroom update dated 26 August 2026 says it closed that day (search summary). Price undisclosed; about $200M reported via TechCrunch sourcing. CyberScoop's announcement-day article said closing was expected in Okta's fiscal Q3 2027, consistent with an August close. — [Okta press release](https://www.okta.com/newsroom/press-releases/okta-signs-definitive-agreement-to-acquire-permiso-security/?es_id=7f119dd352); [SiliconANGLE](https://siliconangle.com/2026/07/30/okta-acquire-permiso-security-reported-200m-identity-security-deal/); [CyberScoop](https://cyberscoop.com/okta-acquires-permiso-security-ai-identity-threat-detection/)
- Permiso (ITDR): draws on more than 2,500 signals from over 70 identity-related integrations; flags excessive permissions, unused credentials, unusual AI-agent behaviour and policy violations; covers systems outside Okta's view such as Entra ID and Active Directory. P0 Labs research team joins Okta. — [CyberScoop](https://cyberscoop.com/okta-acquires-permiso-security-ai-identity-threat-detection/)
- Posture + detection fusion (Okta's stated plan): a posture finding (dormant admin account) plus a later detection (login from unfamiliar IP) yields a higher-confidence alert. Okta also plans "SandyClaw", which tests agent skills and prompts in an isolated environment before they reach customer systems, aimed at supply-chain attacks. — [CyberScoop](https://cyberscoop.com/okta-acquires-permiso-security-ai-identity-threat-detection/)
- ISPM inventory: a prioritised Non-Human Identities page listing service accounts, API keys, tokens, users holding keys, and AI agents (including Salesforce Agentforce), with key name, last rotation and expiration date. Detections map to OWASP NHI categories: over-privileged admin service accounts, unused service accounts, unused tokens and keys, unrotated keys and tokens. — [Okta ISPM docs](https://help.okta.com/ispm/en-us/content/topics/ispm/nhi.htm)
- Remediation: Okta Privileged Access vaults service accounts, applies automated rotation policies and just-in-time access for machine identities. — [Okta blog](https://www.okta.com/blog/2025/04/secure-non-human-identities-with-oktas-unified-platform/)
- Agent SSO (GA 24 August 2026): agents supporting Cross App Access are registered as first-class identities in Universal Directory; Okta issues short-lived identity-governed tokens instead of stored credentials; authorisation moves from each app to the enterprise IdP; admins use the same console as for employees. Included in core SSO at no extra cost. — [Okta Agent SSO press release](https://www.okta.com/newsroom/press-releases/okta-brings-first-class-identity-to-ai-agents-with-agent-sso/)
- Cross App Access: open OAuth extension, incorporated as MCP's Enterprise-Managed Authorization extension; integrations listed include Anthropic (Claude), Atlassian, Datadog, Figma, Glean, Linear, Notion, Slack, Supabase. — [Okta Agent SSO press release](https://www.okta.com/newsroom/press-releases/okta-brings-first-class-identity-to-ai-agents-with-agent-sso/)
- Okta for AI Agents (separate subscription, GA since May 2026): discovers unregistered/shadow agents via browser, endpoint and network detection; assigns named human owners; governs via access certifications, approval workflows and agent deactivation ("kill switch"); extends to service accounts, secrets, custom authorisation servers and agent-to-agent connections. — [Okta Agent SSO press release](https://www.okta.com/newsroom/press-releases/okta-brings-first-class-identity-to-ai-agents-with-agent-sso/)
- Numbers (vendor survey): 34% of organisations apply the same security controls to agents as to human workers. — [Okta Agent SSO press release](https://www.okta.com/newsroom/press-releases/okta-brings-first-class-identity-to-ai-agents-with-agent-sso/)

### Inferences
- A minimal identity record, on Okta's evidence: type, name, owner, last rotated, expires, last used, privilege level, plus posture flags. The four ISPM detections (over-privileged, unused account, unused key, unrotated key) are a sound starter rule set.
- Combining static posture with live detections to raise confidence is a cheap way to cut alert noise.
- Sandboxed pre-admission testing of skills and prompts is directly applicable to a harness that loads third-party skills.

### Gaps
- Agent record schema, ID-JAG token flow details and kill-switch mechanics were not in the pages read. No pricing for Okta for AI Agents. No independent criticism of the Permiso deal found.

---

## B2. Astrix Security (now Cisco)

### Takeaway
Astrix combines NHI discovery with an "Agent Control Plane" that provisions agents from pre-approved profiles with short-lived, scoped credentials. The Cisco acquisition is verified; price and exact close date conflict.

### Cited Findings
- ACQUISITION VERIFICATION: Cisco announced intent to acquire Astrix on 4 May 2026; Cisco's blog carries a 29 June 2026 update saying the deal is complete (search summary), and Astrix's homepage says it is now part of Cisco. Earlier May coverage said "expected to close later this year". — [Cisco blog](https://blogs.cisco.com/news/cisco-announces-intent-to-acquire-astrix-security); [SiliconANGLE](https://siliconangle.com/2026/05/04/cisco-buys-astrix-security-strengthen-ai-agent-discovery-governance/); [Astrix](https://astrix.security/)
- Price conflict: Calcalist reports about $400M (source-based, not disclosed by Cisco); earlier reporting put talks at $250-350M; Signalbase lists $350M. — [Calcalist](https://www.calcalistech.com/ctechnews/article/dy5obf581); [StartupIntros](https://startupintros.com/news/2026-04-10-cisco-acquires-astrix-security); [Signalbase](https://trysignalbase.com/news/acquisitions/astrix-security-acquired-by-cisco-acquisition)
- Integration targets: Cisco Identity Intelligence, Secure Access, Duo, Splunk. Founders' claim: non-human identities outnumber humans about 100:1 (vendor claim). — [Security Boulevard](https://securityboulevard.com/2026/05/cisco-fortifies-ai-defenses-with-acquisition-of-astrix-security/)
- MCP discovery: uses existing EDR telemetry to find MCP servers on endpoints, classifies each as official or shadow, and maps connected agents, credentials, usage patterns and last activity; no new agent to deploy. — [Astrix blog](https://astrix.security/learn/blog/securing-ai-agents-at-scale/)
- Risk scoring: the AI Agent Risk Engine scores each agent on configuration, permissions and observed behaviour, producing an explainable score that updates as conditions change and can gate approvals, trigger workflows or restrict access. Factors and weights not published. — [Astrix blog](https://astrix.security/learn/blog/securing-ai-agents-at-scale/)
- Detection: Threat Center consolidates signals from tokens, service accounts, integrations and activity logs into "Threat Cases" with enrichment, owner, status, exclusions and automation hooks. — [Astrix blog](https://astrix.security/learn/blog/securing-ai-agents-at-scale/)
- Agent Control Plane: agents provisioned from pre-approved profiles with least privilege, short-lived precisely scoped credentials, just-in-time access, enforced policies and audit trails. Launch date conflict: press release 16 September 2025 vs a WorkOS article saying December 2024. — [Astrix blog](https://astrix.security/learn/blog/securing-ai-agents-at-scale/); [Astrix ACP press release](https://www.finanzen.net/nachricht/aktien/astrix-security-announces-the-first-ai-agent-control-plane-acp-for-secure-by-design-agent-deployment-14836433); [WorkOS](https://workos.com/blog/astrix-security-vs-workos-non-human-identity-enterprise-authentication)
- Identity graph links agents, MCP servers, secrets, permissions and owners; an "MCP Secret Wrapper" is listed among its MCP offerings. — [cybersectools listing](https://cybersectools.com/tools/astrix-secure-ai-agents)

### Inferences
- Reusing telemetry the organisation already has (EDR) for discovery is a low-friction pattern: the harness can mine existing logs before deploying anything new.
- "Pre-approved profile" provisioning turns agent onboarding into choosing a template, which keeps least privilege the default.

### Gaps
- Credential issuance mechanics, Secret Wrapper internals, rotation workflows and ownership-attribution method: not found. No pricing.

---

## B3. Oasis Security (now Cyera)

### Takeaway
Oasis treats owner assignment as the prerequisite for every other lifecycle step and, for agents, replaces standing credentials with a request that states intent, is checked by deterministic policy, and results in a just-in-time identity that is torn down afterwards.

### Cited Findings
- Corporate: see A5 for the Cyera deal. Oasis raised a $120M Series B in March 2026 (about $195M total). — [GovInfoSecurity](https://www.govinfosecurity.com/oasis-raises-120m-series-b-to-safeguard-agentic-identities-a-31301)
- Ownership first: Oasis suggests an owner for each identity using "AI and advanced heuristics", and states that clear ownership is what enables rotation, risk management and decommissioning. — [Oasis governance page](https://www.oasis.security/solutions/governance); [Oasis asset management](https://oasis.security/asset-management)
- Lifecycle: continuous monitoring, automated secret rotation, attestation and policy enforcement; for decommissioning it provides full context on consumers and resource access so stale identities can be removed without breaking services. — [Oasis governance page](https://www.oasis.security/solutions/governance)
- Provisioning: NHI Provisioning embeds owner and least-privilege policy at creation and auto-enrols the identity for rotation and automated decommissioning. — [Help Net Security](https://www.helpnetsecurity.com/2025/04/29/oasis-nhi-provisioning/)
- Agentic Access Management: access is requested with a stated purpose instead of static credentials or broad OAuth grants; a prompt, tool call or plan is converted to structured intent (resource, operation, scope, purpose); deterministic policy decides; an ephemeral just-in-time identity scoped to the task is issued and torn down; a session is blocked if the action does not match the approved intent (read intent attempting delete). Flow in the Cursor integration: analyse intent, tie to policy, just-in-time access, audit trail. — [Oasis AAM launch](https://www.oasis.security/blog/introducing-oasis-agentic-access-management); [NHI Mgmt Group](https://nhimg.org/articles/agentic-access-management-reframes-identity-governance-for-ai-agents/); [Oasis x Cursor](https://www.oasis.security/blog/cursor-oasis-governing-agentic-access)
- Independent commentary: rotating credentials without knowing ownership, workload dependency and access scope "only changes the secret, not the exposure model". — [NHI Mgmt Group](https://nhimg.org/articles/non-human-identity-management-now-needs-lifecycle-governance/)

### Inferences
- Order of operations for a credential tracker: discover, attribute owner, map consumers, then rotate or retire. Rotation without a consumer map causes outages.
- "Probabilistic inference of intent, deterministic decision on policy" is the cleanest statement of how to put an LLM in an access path without letting it decide.

### Gaps
- No public documentation on how intent is inferred or how policies are written. No pricing, no independent testing.

---

## B4. Token Security

### Takeaway
Token's contribution is ownership verification as a workflow (propose an owner from activity signals, ask them to confirm or deny) and right-sizing an agent's permissions against its declared purpose.

### Cited Findings
- Discovery: continuous, across hybrid and multi-cloud, covering custom GPTs, autonomous services, MCP servers and coding agents; integrations with OpenAI, Anthropic, Azure OpenAI, AWS Bedrock, Glean and Microsoft 365 Copilot. Inputs listed elsewhere: identity data, credential usage, API telemetry, runtime activity. — [Token lifecycle launch](https://www.token.security/blog/token-security-extends-identity-governance-to-autonomous-ai-with-ai-agent-identity-lifecycle-management); [Token NHI use case](https://www.token.security/use-cases/non-human-identity-security)
- Ownership verification (February 2026 feature): activity and contextual signals identify potential owners; the recipient confirms or denies; unverified agents are flagged for remediation. — [Token verification blog](https://www.token.security/blog/ai-agent-and-identity-verification-securing-the-identities-that-act-on-your-behalf)
- Lifecycle: every agent requires a named human owner; flags dormant, orphaned or no-longer-aligned agents; retires unused agents to prevent "ghost agents"; right-sizes permissions from the agent's purpose, required inputs and expected outputs; logs agent actions including agent-to-agent interactions. — [Token lifecycle launch](https://www.token.security/blog/token-security-extends-identity-governance-to-autonomous-ai-with-ai-agent-identity-lifecycle-management)
- Numbers: Moderna grew from 750 to over 3,000 internal GPT agents in a year (customer example in vendor post). A Token-commissioned CSA survey reports 82% of organisations found at least one agent created without security/IT knowledge in the past year (vendor-commissioned). — [Token lifecycle launch](https://www.token.security/blog/token-security-extends-identity-governance-to-autonomous-ai-with-ai-agent-identity-lifecycle-management); [BleepingComputer sponsored piece](https://bleepingcomputer.com/news/security/every-ai-agent-is-an-identity-most-organizations-dont-treat-them-that-way)
- Independent-ish commentary: security teams can enforce controls, but business ownership is what stops an identity becoming an orphan. — [NHI Mgmt Group](https://nhimg.org/articles/ai-agent-identity-governance-needs-a-new-control-model/)

### Inferences
- Ownership should carry a state: suggested, confirmed, denied, unverified. A confirmed owner is stronger evidence than an inferred one and should be stored as such.
- Storing a declared purpose per identity enables a "designed to do vs actually doing" comparison.

### Gaps
- Discovery mechanism (API vs agent), deprovisioning mechanics, pricing, accuracy: not found. Token appears to remain independent; I found no acquisition report but did not search specifically.

---

## B5. Aembit

### Takeaway
Aembit is the clearest published architecture for "the agent never holds the credential": a policy engine in the cloud, an interception proxy next to the workload, identity proven by environment attestation instead of a secret, and credentials injected into the outbound request.

### Cited Findings
- Planes: Aembit Cloud is control and management plane (policy decisions, trust verification, conditions, credential retrieval, logging) and is designed not to process or log application data. Aembit Edge is the data plane near the workload: it intercepts outbound requests, gathers identity evidence, asks Cloud for a decision, injects the credential, and blocks on denial. No application code changes. — [Aembit docs](https://docs.aembit.io/get-started/how-aembit-works/)
- Trust Providers: identity verified without pre-shared secrets from cloud instance metadata, Kubernetes service account tokens, SPIFFE SVIDs or CI/CD platform identity tokens. — [Aembit docs](https://docs.aembit.io/get-started/how-aembit-works/)
- Access Policy: links one client workload to one server workload and names the trust provider, access conditions, content security (for MCP tool traffic) and credential provider. No matching policy means deny. — [Aembit docs](https://docs.aembit.io/get-started/how-aembit-works/)
- Access Conditions: time of day, GeoIP, host security posture (can come from Wiz or CrowdStrike); all must pass. — [Aembit docs](https://docs.aembit.io/get-started/how-aembit-works/)
- Credential Providers: short-lived tokens from AWS STS, Azure and Google workload identity federation, OAuth servers, or internal stores; Edge injects the credential, typically as an HTTP header; the client workload never sees or stores it. — [Aembit docs](https://docs.aembit.io/get-started/how-aembit-works/)
- Request sequence: intercept, identify workload, match policy, verify trust, evaluate conditions, retrieve credential, inject and forward. — [Aembit docs](https://docs.aembit.io/get-started/how-aembit-works/)
- AI agents: an MCP Authorization Server provides OAuth 2.1 for MCP clients; an MCP Identity Gateway proxies MCP traffic, uses token exchange to obtain the credential for the target and hands it to the MCP server, so the agent never holds it, "not even the short-lived token". — [Aembit docs](https://docs.aembit.io/get-started/how-aembit-works/); [Aembit GA blog](https://aembit.io/blog/aembit-iam-for-agentic-ai-is-now-generally-available/)
- Blended identity: one policy evaluates the IdP-validated user identity together with the agent's workload identity; each log event records both. Logs stream to S3 or GCS for SIEM. — [Aembit blended identity docs](https://docs.aembit.io/ai-guide/blended-identity/); [Aembit docs](https://docs.aembit.io/get-started/how-aembit-works/)
- Vendor claim: 85% cut in credential issuance, rotation and audit work for an unnamed customer; no independent source. — [Aembit](https://www.aembit.io)

### Inferences
- This is the reference pattern for a self-hosted harness: put a small deterministic broker between the model and every credentialed call; give the model a handle, never the secret.
- Posture-conditioned access (deny if the host is unhealthy) is a ready-made self-safeguard: the agent loses access when its own runtime fails a check.
- Logging both "who asked" and "which agent acted" on every event solves attribution.

### Gaps
- Pricing and independent evaluation not found. Rotation/retirement of legacy static secrets is outside the page read.

---

## B6. Entro Security (now SailPoint)

### Takeaway
Entro inventories secrets, NHIs and agents together and maps which agent uses which secret; its agent discovery method list is the most concrete found. The SailPoint acquisition is verified and closed.

### Cited Findings
- ACQUISITION VERIFICATION: SailPoint announced the deal around 15 June 2026 and announced completion on 29 June 2026. Price officially undisclosed; about $200M press-reported. Entro products are sold standalone while integrated with SailPoint Agentic Fabric. — [SailPoint closing release](https://www.sailpoint.com/press-releases/sailpoint-closes-entro-security-acquisition); [SailPoint blog](https://www.sailpoint.com/blog/sailpoint-acquires-entro-security); [SiliconANGLE](https://siliconangle.com/2026/06/15/sailpoint-acquires-ai-agent-security-startup-entro-reported-200m/)
- Agent discovery methods: logs and APIs of cloud/SaaS services that host agents; scanning workstations for AI-related binaries and configuration files; inspecting source code and collaboration tools for API usage and MCP. Covers SaaS agents and local agents configured via MCP (clients and servers). — [MSSP Alert](https://www.msspalert.com/news/entro-extends-nhi-security-to-agentic-ai-bringing-observability-and-control-to-shadow-agents)
- Lineage: maps relationships between agents, NHIs, secrets and resources; assigns every agent, NHI and secret to an accountable owner or team. — [Entro AI/NHI page](https://entro.security/ai-nhi-secrets-security/)
- NHIDR: continuously monitors NHIs and agents for behavioural anomalies; previously used on PATs and extended to agents. — [Entro AI/NHI page](https://entro.security/ai-nhi-secrets-security/)
- Agent governance (solution brief): discovery, then "AIDR" monitoring agent intent through prompt, session and MCP activity, then policy with zero trust and just-in-time access; example policy: block Claude from running DELETE actions on a GitHub MCP server. — [Entro solution brief](https://lp.entro.security/hubfs/Assets/Securing-Agentic-AI-Solution-Brief.pdf)
- Hygiene: tracks activity and flags idle or orphaned secrets for rotation; supports decommissioning stale agents, NHIs and secrets. — [Entro](https://entro.security)
- Entro's risk framing: NHI risk is defined by three elements, consumers, secrets and entitlements. — [NHI Mgmt Group](https://nhimg.org/articles/three-elements-define-nhi-risk-consumers-secrets-and-entitlements/)

### Inferences
- Three discovery surfaces every tracker should cover: provider APIs/logs, developer workstations (config files such as MCP client configs), and code/chat where secrets leak.
- Per-tool, per-verb policies on MCP servers ("this agent may read but not delete on this server") are the practical grain for agent authorisation.

### Gaps
- No independent accuracy evaluation; no pricing. One co-founder's surname is spelled differently across sources.

---

## B7. 1Password (agentic credential handling)

### Takeaway
1Password states the sharpest principle in the set: secrets must not travel over a non-deterministic channel driven by an LLM. Its products apply that as injection (autofill without disclosure), human approval by default, and brokered task-scoped tokens with no refresh capability.

### Cited Findings
- Principles: credentials "should not be exchanged over a non-deterministic channel" driven by an agent or LLM; least privilege by design; credentials should be injected on behalf of the agent so it never handles them; humans explicitly authorise access to sensitive data; if a credential must be delivered it must be short-lived, revocable, minimum-scope and auditable. — [1Password "Where MCP fits"](https://1password.com/blog/where-mcp-fits-and-where-it-doesnt)
- Reasoning: prompt injection or hidden tool instructions can make an agent leak secrets; once a secret is in model context there is no strong revocation and retention is uncontrolled, since agents may cache it or pass it downstream; authentication should run on a deterministic, auditable path separate from the agent's data flow. 1Password uses MCP only for low-risk, read-only organisational metadata. — [1Password "Where MCP fits"](https://1password.com/blog/where-mcp-fits-and-where-it-doesnt)
- Secure Agentic Autofill: fills logins into web workflows without the secret appearing in plaintext or in prompts; first integrated with Browserbase; any credential request must be approved by a human by default; early access from 8 October 2025. — [1Password browser-agent blog](https://1password.com/blog/closing-the-credential-risk-gap-for-browser-use-ai-agents)
- Credential Broker (announced 15 June 2026, private beta, GA targeted late 2026): uses workload identity federation; in the beta GitHub issues a signed token per workflow run identifying repo, branch and workflow; 1Password validates it against a customer trust policy and returns only approved items. No standing vault access, no long-lived secret to distribute. Beta covers GitHub Actions only; agent support planned later in 2026. — [1Password Credential Broker](https://1password.com/blog/introducing-1password-credential-broker)
- Planned agent behaviour: short-lived tokens scoped to a task that expire when the task ends; agents hold no refresh tokens, so they cannot extend their own access without new policy approval; logs include the agent identity and the team member who delegated the task. — [1Password Credential Broker](https://1password.com/blog/introducing-1password-credential-broker)
- Stated limitations: automatic rotation is not in this release; the upstream credential's lifetime still depends on the upstream system (a database password may stay long-lived in the database). — [1Password Credential Broker](https://1password.com/blog/introducing-1password-credential-broker)
- Other: an integration with OpenAI Codex for just-in-time credentials is reported, as is zero-standing-access positioning for humans and agents. — [SecurityWeek](https://www.securityweek.com/1password-teams-with-openai-to-stop-ai-coding-agents-from-leaking-credentials/); [MSSP Alert](https://www.msspalert.com/news/1password-takes-on-pam-with-zero-standing-access-for-humans-and-ai-agents)

### Inferences
- "No refresh token" is a specific, checkable property: an agent that cannot extend its own access needs a deterministic component to re-approve.
- The honest limitation (brokering does not shorten the upstream secret's life) is a design warning: a broker hides long-lived secrets from the agent but the harness must still track and rotate them at source.

### Gaps
- Token lifetimes, pricing and SDK documentation for the Agent Identity Toolkit: not found.

---

## C1. Palo Alto Networks Prisma AIRS (with Protect AI)

### Takeaway
Prisma AIRS 3.0 organises agent security as Discover, Assess, Protect, with a gateway as the control point for tool calls and model access, and scanning extended from models to agent code, MCP servers and skills.

### Cited Findings
- Protect AI: acquisition announced 2025 and folded into Prisma AIRS by October 2025 (search summary). — [Security Boulevard](https://securityboulevard.com/2025/10/palo-alto-networks-extends-scope-and-reach-of-ai-capabilities)
- Components per docs: AI Runtime Firewall, AI Runtime API, AI Model Security, AI Red Teaming, posture management (search summary). — [Prisma AIRS docs](https://docs.paloaltonetworks.com/content/techdocs/en_US/ai-runtime-security)
- Discover (3.0, 23 March 2026): maps enterprise agents across cloud and SaaS, endpoint agents including coding agents on developer machines, and browser-based agents; surfaces MCP servers, plugins and tool interactions. — [Prisma AIRS 3.0 blog](https://www.paloaltonetworks.com/blog/2026/03/prisma-airs-3-0-autonomous-ai/)
- Assess: Agent Artifact Scanning extends model scanning to agent code, MCP servers and skills, checking unsafe permissions, hidden vulnerabilities and indirect-injection paths; Agent Red Teaming uses a multi-agent adversary simulation testing tool misuse and manipulated inputs; Agent Posture Management covers 12 agentic SaaS and cloud platforms. — [Prisma AIRS 3.0 blog](https://www.paloaltonetworks.com/blog/2026/03/prisma-airs-3-0-autonomous-ai/)
- Protect: Agent Identity Security gives each agent a governed identity with defined permissions and traceability; AI Agent Gateway is described as the control plane governing tool calls, model access and external connections by central policy; Agent Runtime Security targets tool misuse, memory manipulation and adversarial instructions; Agentic Endpoint Security governs agent interaction with local files and systems. — [Prisma AIRS 3.0 blog](https://www.paloaltonetworks.com/blog/2026/03/prisma-airs-3-0-autonomous-ai/)
- Koi Security: a proposed acquisition, not closed at the time of the 3.0 post. — [Prisma AIRS 3.0 blog](https://www.paloaltonetworks.com/blog/2026/03/prisma-airs-3-0-autonomous-ai/)
- Later: July 2026 release notes add custom organisation-specific model-scanning rules and an AI Gateway (search summary). — [Prisma AIRS July 2026 notes](https://docs.paloaltonetworks.com/ai-runtime-security/new-features/by-date/prisma-airs/july-2026)
- Relevant self-criticism from the same company: Unit 42's AdvJudge-Zero reported 99% success bypassing LLM-judge guardrails across major architectures (search summary of secondary coverage). — [Cybersecurity News](https://cybersecuritynews.com/gaps-in-cloud-based-llm-guardrails/)

### Inferences
- Scanning skills and MCP servers as supply-chain artifacts before use, the same way models are scanned, is now a mainstream control.
- A gateway through which all tool calls pass is the consensus enforcement point across this category (see also Prompt Security, Aembit, Noma).

### Gaps
- Enforcement mechanics, policy syntax, pricing and whether Koi closed: not found. The 3.0 post makes no quantified claims.

---

## C2. Zenity

### Takeaway
Zenity decomposes every agent interaction into typed steps and enforces at the step level, with each step linked back to the inventory record of the agent that produced it.

### Cited Findings
- Three layers: discovery/inventory with ownership and dependency mapping (including shadow agents and MCPs), posture (policies on configuration, permissions, tool access and memory before deployment), runtime detection and response. — [Zenity platform](https://zenity.io/platform.md); [Zenity](https://www.zenity.io/)
- Step model: AIDR breaks interactions into steps grouped by thread in one activity table; step types are AI Message, RAG, Tool Invocation, Trigger and User Message; the agent name links to the AISPM inventory record (search summary of docs). — [Zenity AIDR docs](https://docs-next.zenity.io/user-guide/ai-detection-response)
- Enforcement: correlates intent, permissions and actions with inline enforcement to stop unsafe actions before impact, including indirect prompt injection; "one boundary, defined once" applies across SaaS, homegrown and endpoint agents. The docs navigation lists Boundaries, a Boundaries CLI, Inline Prevention and a Kill switch as separate enforcement features (I saw only the titles). — [Zenity AIDR page](https://zenity.io/platform/ai-detection-and-response); [Zenity AIDR docs](https://docs-next.zenity.io/user-guide/ai-detection-response)
- Standards work: MITRE ATLAS's October 2025 update added 14 agent-focused techniques through collaboration with Zenity Labs (search summary). — [Zenity on ATLAS](https://zenity.io/blog/current-events/mitre-atlas-ai-security)
- Funding: a page title cites a $125M raise (search result title only). — [Zenity AIDR page](https://zenity.io/platform/ai-detection-and-response)

### Inferences
- A five-type step schema (user message, trigger, retrieval, tool invocation, model message) is a practical audit-log schema for any agent harness; it makes "which untrusted retrieval preceded this tool call" a queryable question.
- A kill switch as a distinct, documented feature, separate from policy, is worth copying.

### Gaps
- Detection logic, blocking modes and kill-switch mechanics were not readable. No pricing, no independent evaluation.

---

## C3. Noma Security

### Takeaway
Noma's notable design is the "Agentic Risk Map": a graph of each agent's tools, identities and knowledge sources used to show blast radius, plus per-tool allow/block on MCP servers.

### Cited Findings
- Discovery: scans to find models, agents, MCP servers and data sources and builds an inventory and relationship map; profiles each agent's toolsets, data access and MCP connections; supports AI-BOM for EU AI Act and NIST alignment. — [AppSecSanta profile](https://appsecsanta.com/noma-security); [Noma agent solution launch](https://www.webull.com/news/13289276502262784)
- Agentic Risk Map: visualises each agent's connections, tools, identities and knowledge sources and maps blast radius to uncover cascading risk. — [Digital IT News](https://digitalitnews.com/?p=16640)
- Runtime: "AI-DR" enforces security, privacy and compliance policy before autonomous actions execute; Agentic Access Control gives a live attributable inventory of every agent and MCP server with per-tool allow/block policy and runtime enforcement. — [DRJ](https://drj.com/industry_news/noma-launches-agentic-access-control-to-govern-ai-agents-and-mcp-servers-across-the-enterprise/)
- Endpoint: coverage extended to employee endpoints. — [VMblog](https://vmblog.com/news/noma-extends-agent-security-and-governance-to-the-employee-endpoint/)
- Competitor criticism (Salt Security, interested party): Noma has no runtime API traffic monitoring and the risk map is derived from configuration data. — [Salt comparison](https://salt.security/vs-noma-security)
- Recognition: Gartner Cool Vendor in AI Security 2025, per Noma's announcement. — [Noma announcement](https://www.webull.com/news/13646355776209920)

### Inferences
- The Salt critique points to a real design choice: a map built from configuration shows what an agent could reach; a map built from traffic shows what it does reach. A harness should record both and flag the difference.

### Gaps
- No independent review of accuracy; pricing not found; no acquisition report found for Noma in 2026 (one search, no results).

---

## C4. Lakera (now Check Point)

### Takeaway
Lakera Guard is a screening API called per interaction or agent step, with detectors and thresholds set in a server-side policy; its most reusable output is public benchmark work showing that model reasoning ability, not size, predicts resistance in agent settings.

### Cited Findings
- Corporate: Check Point completed its acquisition of Lakera; about $300M reported; exact completion date unclear from sources (earlier articles expected Q4 2025). — [CRN Asia](https://www.crnasia.com/india/news-network/news/check-point-software-technologies-completes-acquisition-of-lakera/); [Ynet](https://www.ynetnews.com/business/article/bksoa0dogl)
- Call model: the application or gateway calls the Guard API (`/v2/guard`) for each user interaction or agent step and acts on the result; which detectors run and at what thresholds is controlled by the Lakera project policy, not the caller. Detector families: prompt_attack, pii, moderated_content, unknown_links, custom. Confidence levels range from l1_confident to l4_less_likely (third-party wrapper docs). — [Lakera Guard docs](https://docs.lakera.ai/guard); [Lakera policies docs](https://docs.lakera.ai/docs/policies); [Bifrost integration docs](https://docs.getbifrost.ai/integrations/guardrails/lakera)
- Latency depends on content length and detectors used; no figure published in what I read. — [Lakera policies docs](https://docs.lakera.ai/docs/policies)
- b3 benchmark (with UK AI Security Institute researchers): 10 agent "threat snapshots" and 19,433 crowdsourced attacks from Gandalf: Agent Breaker; covers system-prompt exfiltration, phishing-link insertion, malicious code injection, denial of service and unauthorised tool calls. Across 31 LLMs, reasoning capability improved security, model size did not correlate, closed models generally beat open-weight ones. — [IT Brief](https://itbrief.com.au/story/new-benchmark-tool-aims-to-strengthen-ai-agent-security); [CRN India](https://www.crn.in/?p=73882)
- PINT benchmark: prompt-injection detector benchmark with a non-public dataset to prevent overfitting; Lakera says Guard is not trained on it. — [Lakera PINT](https://lakera.ai/blog/lakera-pint-benchmark)

### Inferences
- The `unknown_links` detector is a specific anti-exfiltration control worth replicating: flag any URL in model output that is not on a known list.
- Testing the "threat snapshot" (the single decision point where an injection would matter) is cheaper than simulating whole workflows and suits a harness's own regression tests.

### Gaps
- No Lakera-specific documentation on screening tool calls or tool outputs found. Pricing not found.

---

## C5. HiddenLayer

### Takeaway
HiddenLayer comes from model supply-chain scanning and has extended runtime detection to agents and, in 2026, to the agent harness around coding agents; it is also a source of research showing guardrail layers can themselves be attacked.

### Cited Findings
- Platform areas: AI discovery, supply-chain security, runtime defence, attack simulation (AISec Platform 2.0, April 2025 per third-party profile). — [AppSecSanta profile](https://appsecsanta.com/hiddenlayer); [HiddenLayer](https://hiddenlayer.com/)
- Model Scanner: inspects models, weights and pickle files for malicious payloads and backdoors before deployment (secondary listing). — [toolradar listing](https://toolradar.com/tools/hiddenlayer)
- Agentic runtime update: three capabilities, agentic runtime visibility, investigation and threat hunting, detection and enforcement. — [HiddenLayer press release](https://hiddenlayer.com/news/hiddenlayer-unveils-new-agentic-runtime-security-capabilities-for-securing-autonomous-ai-execution)
- Agent Harness Security: extends the Runtime Security module to secure AI coding agents at runtime (date unclear, possibly March 2026). — [PR Newswire via Webull](https://www.webull.com/news/15339504366003201)
- Taxonomy: a datasheet says the platform maps to MITRE ATLAS and OWASP LLM, "over 64 tactics" (vendor datasheet). — [HiddenLayer datasheet](https://assets.store.crowdstrike.com/9748z14dd5zg/1g7jITe1BEsRqN6lc0M0UB/21ff03435b8885d566a60d1ab4c24925/HL_AISecPlatform.pdf)
- Vendor statistic: one in eight AI breaches linked to agentic systems (HiddenLayer's own 2026 threat report). — [HiddenLayer press release](https://hiddenlayer.com/news/hiddenlayer-unveils-new-agentic-runtime-security-capabilities-for-securing-autonomous-ai-execution)
- Research: HiddenLayer argues that if the base LLM can be tricked by prompt injection, an LLM judge inherits the same weakness; its EchoGram technique targets the guardrail layer itself (search summary of secondary coverage). — [Cybersecurity News](https://cybersecuritynews.com/openai-guardrails-bypassed/)

### Inferences
- "Same-model judge inherits the same weakness" argues against using the agent's own model as its only safety check; use a deterministic check or a structurally different one.

### Gaps
- HiddenLayer's own AIDR and scanner docs not retrieved; supported formats, AIBOM format, pricing not found.

---

## C6. Pillar Security

### Takeaway
Pillar's main public artefact is the SAIL framework, a free lifecycle map of AI-specific risks; its product adds workstation-level discovery, MCP allowlists and per-agent tuned guardrails.

### Cited Findings
- SAIL: more than 70 AI-specific risks across seven lifecycle phases from planning to monitoring; SAIL 2.0 expands agentic attack surfaces, runtime controls and retirement, and remains free and open. Two dates appear: a July 2025 original and a July 2026 2.0 post. — [NHI Mgmt Group on SAIL](https://nhimg.org/articles/sail-framework-formalises-lifecycle-controls-for-secure-ai-systems/); [Pillar SAIL 2.0](https://www.pillar.security/blog/introducing-sail-2-0-framework-a-practical-guide-to-secure-ai-agents)
- Discovery phase inventories models, datasets, agent configurations, MCP servers, agent identities and no-code builders; product discovery reaches developer workstations for local assets. — [Pillar SAIL 2.0](https://www.pillar.security/blog/introducing-sail-2-0-framework-a-practical-guide-to-secure-ai-agents); [Pillar platform](https://www.pillar.security/platform)
- Runtime: "adaptive" guardrails that consider agent intent and behaviour patterns and are tuned per agent to reduce false positives; MCP allowlists with flags on connections to unapproved servers. — [Pillar runtime guardrails](https://www.pillar.security/platform/runtime-guardrails); [Pillar platform](https://www.pillar.security/platform)
- Analyst points: action-level control is distinct from access control; runtime guardrails and sandboxed execution are separate controls and should not be treated as one layer. — [NHI Mgmt Group on SAIL 2.0](https://nhimg.org/articles/sail-20-frames-the-operational-gap-in-secure-ai-agent-governance/)

### Inferences
- Three layers to keep separate in a harness design: what the agent can reach (access), what it may do with it (action policy), and where it runs (sandbox).
- Retirement as an explicit lifecycle phase for agents mirrors NHI decommissioning.

### Gaps
- No independent testing of guardrail efficacy; pricing not found.

---

## C7. Prompt Security (now SentinelOne)

### Takeaway
Prompt Security's relevant design is an MCP gateway that sits between AI applications and MCP servers, risk-scores servers, and enforces policy by user, agent and action type.

### Cited Findings
- Corporate: SentinelOne completed the acquisition on 5 September 2025; sold as AI Usage Control, Agentic AI Security and AI Application Security. — [AppSecSanta profile](https://appsecsanta.com/prompt-security); [SentinelOne blog](https://www.sentinelone.com/blog/a-new-chapter-for-ai-and-cybersecurity-sentinelone-acquires-prompt-security/)
- Discovery: maps every agent and MCP server, uncovering shadow MCP servers, local processes and agents embedded in developer tools; earlier product used a lightweight endpoint agent and browser extensions to find sanctioned and unsanctioned GenAI use. — [SentinelOne agentic blog](https://www.sentinelone.com/blog/prompt-security-for-agentic-ai/); [WWT partner article](https://www.wwt.com/article/partner-pov-turn-blind-trust-into-verified-control-with-prompt-security-for-agentic-ai)
- MCP gateway: sits between AI applications and more than 13,000 known MCP servers, intercepting every call, prompt template and response; server risk scoring, policy enforcement, audit logging, endpoint-level enforcement; policies by user, agent and action type for least privilege. — [SentinelOne agentic blog](https://www.sentinelone.com/blog/prompt-security-for-agentic-ai/); [AppSecSanta profile](https://appsecsanta.com/prompt-security)
- Covers coding assistants (GitHub Copilot, Cursor, Claude Code). Pricing not public. — [AppSecSanta profile](https://appsecsanta.com/prompt-security)

### Inferences
- A reputation catalogue of known MCP servers plus a default-deny for unknown ones is the MCP analogue of a package allowlist.

### Gaps
- Detection methods and independent evaluation not found.

---

## D. Standards and guidance: what each concretely recommends for an agent with privileged access

### Takeaway
The standards converge on the same short list: give the agent its own identity, short-lived task-scoped credentials, per-action policy checks outside the model, human approval for high-impact or goal-changing actions, tamper-evident logs tied to a human delegator, supply-chain pinning for tools, and a kill switch. NIST's work is still at the question-asking stage; a NIST scientist has also argued guardrails are provably incomplete.

### Cited Findings
- OWASP Top 10 for Agentic Applications 2026 (published 9 December 2025, 100+ contributors): built on two principles, Least Agency (grant only the minimum autonomy needed for safe, bounded tasks) and Strong Observability. — [TechRepublic](https://www.techrepublic.com/article/news-owasp-ai-agent-risk-list/); [OWASP resource page](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/)
- The ten items with mitigations, as summarised by a secondary source (wording should be checked against the OWASP PDF): ASI01 Agent Goal Hijack (treat natural-language input as untrusted, limit tool privileges, human approval for goal changes or high-impact actions); ASI02 Tool Misuse (strict tool scoping, sandboxing, argument validation, policy on every invocation); ASI03 Identity and Privilege Abuse (short-lived credentials, task-scoped permissions, authorisation on every action, isolated agent identities); ASI04 Agentic Supply Chain (signed manifests, curated registries, dependency pinning, kill switches for compromised components); ASI05 Unexpected Code Execution (treat generated code as untrusted, hardened sandboxes, preview before execution); ASI06 Memory and Context Poisoning (segment memory, filter before ingestion, track provenance, expire suspicious entries); ASI07 Insecure Inter-Agent Communication (mutual TLS, signed payloads, anti-replay, authenticated discovery); ASI08 Cascading Failures (isolation boundaries, rate limits, circuit breakers); ASI09 Human-Agent Trust Exploitation (forced confirmation, immutable logs, clear risk indicators, no persuasive language in critical flows); ASI10 Rogue Agents (governance, sandboxing, behavioural monitoring, kill switches). — [Aikido summary](https://www.aikido.dev/blog/owasp-top-10-agentic-applications)
- Additional secondary detail on ASI02/ASI03: validate tool arguments against an allow-list of safe ranges; log every tool call with full arguments; a sub-agent should get the minimum for its own function, not inherit the spawner's privileges; flags that bypass confirmation prompts remove the oversight that catches malicious operations. — [Descope](https://www.descope.com/blog/post/owasp-agentic-top-10-identity); [systemprompt.io guide](https://systemprompt.io/guides/owasp-agentic-top-10-implementation)
- OWASP Top 10 for LLM Applications 2025: LLM01 Prompt Injection remains first; recommended practice includes separating instruction sources from untrusted content and enforcing boundaries outside the model. LLM06 Excessive Agency is excessive functionality, permissions and autonomy; mitigations are limiting functionality, shrinking privileges, removing approval-free execution for high-impact actions, and keeping security rules in deterministic application logic rather than in prompts (secondary summaries). — [Invicti](https://invicti.com/blog/web-security/owasp-top-10-risks-llm-security-2025); [Gravitee](https://www.gravitee.io/blog/owasp-top-10-for-llm-applications-2025-a-practical-guide)
- MITRE ATLAS: agent-focused techniques added from October 2025 (14 via Zenity Labs collaboration) and through 2026. Named entries include AML.T0104 Publish Poisoned AI Agent Tool, AML.T0110 AI Agent Tool Poisoning, AML.T0098 AI Agent Tool Credential Harvesting, AML.T0010.005 (AI Agent Tool, under AI Supply Chain Compromise), AML.T0051 Prompt Injection; AML.M0035 AI Red Team added as a mitigation in v2026.07. Controls named by a practitioner write-up: provenance checks, registry pinning, tool allowlisting, runtime monitoring, and asking what would detect a tool that changed between sessions. Counts conflict across secondary sources (for example 120 techniques vs 170 vs 208 entries), so check the official changelog. — [dev.to write-up](https://dev.to/brennhill/mitre-atlas-now-has-agentic-attack-techniques-3815); [Vectra ATLAS guide](https://vectra.ai/topics/mitre-atlas); [Zenity on ATLAS](https://zenity.io/blog/current-events/mitre-atlas-ai-security)
- NIST NCCoE concept paper "Accelerating the Adoption of Software and AI Agent Identity and Authorization" (draft, 5 February 2026, comments to 2 April 2026; read directly): a planned demonstration project, not guidance. Areas of interest: identification that lets access systems distinguish agent from human identities and manage actions "from controlled human-in-the-loop approval to autonomous action"; authorisation via OAuth 2.0 and policy-based access control; access delegation linking specific user identities to agents; logging that links agent actions to the non-human identity; tracking data flows, that is provenance of prompts and data inputs to support policy decisions on actions. — [NIST NCCoE concept paper](https://www.nccoe.nist.gov/sites/default/files/2026-02/accelerating-the-adoption-of-software-and-ai-agent-identity-and-authorization-concept-paper.pdf)
- Same paper, standards under consideration: MCP, OAuth 2.0/2.1 and extensions, OpenID Connect, SPIFFE/SPIRE, SCIM, NGAC, applied with SP 800-207 (zero trust), SP 800-63-4 and NISTIR 8587 (protecting tokens and assertions). RAG-only and LLM-only systems are out of scope; external agents from untrusted sources are deferred. — [NIST NCCoE concept paper](https://www.nccoe.nist.gov/sites/default/files/2026-02/accelerating-the-adoption-of-software-and-ai-agent-identity-and-authorization-concept-paper.pdf)
- Same paper, open questions that double as a design checklist: what metadata is essential for an agent identity and should it be ephemeral or fixed; how to handle key issuance, update and revocation; how to establish least privilege when required actions are not predictable; how an agent proves authority for a specific action and conveys intent; how to bind agent identity to human identity for human-in-the-loop authorisation; how to log actions and intent in a tamper-proof, verifiable way with non-repudiation; what minimises impact after a prompt injection has occurred. — [NIST NCCoE concept paper](https://www.nccoe.nist.gov/sites/default/files/2026-02/accelerating-the-adoption-of-software-and-ai-agent-identity-and-authorization-concept-paper.pdf)
- NIST CAISI: issued an RFI on securing AI agent systems (January 2026) and launched an AI Agent Standards Initiative on 17 February 2026 with three pillars (as reported by CSA). — [NIST news](https://www.nist.gov/news-events/news/2026/02/new-concept-paper-identity-and-authority-software-agents); [CSA Agentic Identity note](https://labs.cloudsecurityalliance.org/research/csa-slack-20260916-225950-csa-styled/)
- CSA "Agentic Identity: Emerging Standards and Security Guidance" (16 September 2026): use OAuth 2.1 with PKCE and RFC 8707 resource indicators for MCP servers and never run them with authorisation disabled; SPIFFE/SPIRE for workload identity with automatic rotation and revocation for identities that may live minutes (limitation: attestation assumes the issuer controls the infrastructure); signed Agent Cards in A2A; inventory every agent identity including those reusing a developer's or service account's credentials; migrate shared credentials to scoped, uniquely attributable ones; keep an internal agent registry recording identity, owner, permitted tools and permitted counterpart agents; require human verification before high-impact actions such as modifying persistent data or triggering deployments. It notes MCP and A2A still lack native verification of full delegated-action provenance across agents. — [CSA Agentic Identity note](https://labs.cloudsecurityalliance.org/research/csa-slack-20260916-225950-csa-styled/)
- CSA "Agentic AI Identity and Access Management: A New Approach" (18 August 2025): layered architecture using decentralised identifiers, verifiable credentials, zero-knowledge proofs, an Agent Name Service, dynamic access control and global session management, with MAESTRO (seven layers) for threat analysis. A related CSA article argues ephemeral authentication removes rotation schedules and supports just-in-time permission requests. — [CSA publication](https://cloudsecurityalliance.org/artifacts/agentic-ai-identity-and-access-management-a-new-approach); [CSA article](https://cloudsecurityalliance.org/articles/agentic-ai-identity-management-approach)
- Guardrail incompleteness: NIST scientist Apostol Vassilev's paper in IEEE Security & Privacy (May-June 2026) argues that for any finite guardrail set an adversarial prompt exists that it mishandles; CSA summarised it. — [CSA research note](https://labs.cloudsecurityalliance.org/research/csa-research-note-nist-ai-guardrail-incompleteness-20260615/)
- Meta "Agents Rule of Two" (31 October 2025, not a standards body but widely cited): within one session an agent should have at most two of [A] processes untrustworthy input, [B] accesses sensitive systems or private data, [C] changes state or communicates externally. If all three are needed, do not run autonomously: start a new session with fresh context or require human approval or other reliable validation. An agent may move between configurations, for example disabling external communication before touching internal systems. Stated limits: does not cover agent mistakes, excessive privilege or low-impact injection, and a user can blindly confirm. — [Meta AI blog](https://ai.meta.com/blog/practical-ai-agent-security/)
- Commentary: Simon Willison called the Rule of Two the best practical advice available given no reliable injection defence, alongside "The Attacker Moves Second", which a secondary review says tested 12 published defences against adaptive attacks. Critics say the rule does not stop compromise spreading between connected agents. — [Simon Willison](https://simonwillison.net/2025/Nov/2/new-prompt-injection-papers/); [Ken Huang](https://kenhuangus.substack.com/p/the-rule-of-two-vs-reality-why-metas)

### Inferences
- For an agent that reads untrusted content while holding credentials, the guidance reduces to: do not rely on detection; remove one leg (no credentials in that session, or no outbound/state-changing ability, or only trusted input), and where all three are unavoidable put a human or deterministic validator on the action.
- NIST's unanswered questions show that agent identity metadata, intent expression and tamper-proof logging have no settled standard as of late 2026; an open-source harness has to pick conventions (SPIFFE-style workload identity plus OAuth token exchange are the safest bets given what NIST and CSA name).

### Gaps
- I could not open the official OWASP agentic PDF or the earlier OWASP "Agentic AI Threats and Mitigations" (T1-T15) document; the ASI mitigations above are from secondary summaries.
- Official MITRE ATLAS mitigation IDs mapped to agent techniques were not retrieved.
- NIST CAISI RFI contents and any resulting guidance were not found. The NCCoE paper's pages after page 8 (use cases, appendix) were not read.

---

## E. Cross-cutting: shared design patterns and safeguards an always-on security agent should apply to itself

### Takeaway
Across all three areas the same architecture recurs: a continuously updated graph of assets, identities and data; prioritisation by reachable impact; an owner on every record; deterministic policy and credential brokering between the model and anything sensitive; and a human or separate verifier at the point of action. The safeguards for the harness itself follow directly, and several vendors' own research says detection-style guardrails cannot be the only defence.

### Cited Findings
- Cloud pattern 1, two collection modes feeding one model: out-of-band API and snapshot reads for breadth (Wiz, Orca, Cyera) plus eBPF sensors for what actually runs (Upwind, Sysdig, Wiz sensor). Independent analysis says agentless gives fast visibility but struggles with ephemeral workloads and runtime context, while agents give richer data at deployment cost. — [SACR](https://softwareanalyst.substack.com/p/redefining-cnapp-a-complete-guide)
- Cloud pattern 2, prioritise by combination and reachability: Wiz's toxic combination (vulnerable + exposed + data access), Orca's path scoring by exploitability, internet access, data sensitivity and regulatory exposure. — [Wiz remediation playbook](https://wiz.io/blog/wiz-remediation-playbook); [Orca Unified Data Model](https://orca.security/platform/unified-data-model/)
- Cloud pattern 3, drift as a delta against a declared baseline (Sysdig: binary not in image) or as a change timeline (Wiz Audit History). — [Sysdig drift docs](https://docs.sysdig.com/en/docs/sysdig-secure/policies/threat-detect-policies/manage-policies/drift-control/); [Wiz Audit History](https://wiz.io/it-it/blog/introducing-audit-history)
- Cloud pattern 4, closed loop with separated roles: validate, decide fix-or-downgrade, attribute owner from commits/tags/CMDB/logs, human approves, next scan verifies; actions are pre-deployed and revertible. — [Wiz remediation playbook](https://wiz.io/blog/wiz-remediation-playbook); [Wiz Green Agent blog](https://www.wiz.io/blog/green-agent-agentic-remediation)
- Identity pattern 1, lifecycle order: discover, attribute owner, assess posture, rotate, decommission, with ownership as the enabler. — [Oasis asset management](https://oasis.security/asset-management); [KuppingerCole](https://www.kuppingercole.com/blog/care/cyera-buys-its-way-into-identity)
- Identity pattern 2, record contents seen across vendors: type, name, owner (with verification state), last rotation, expiry, privilege level, consumers, last activity, linked secrets and resources, declared purpose. — [Okta ISPM docs](https://help.okta.com/ispm/en-us/content/topics/ispm/nhi.htm); [Token verification blog](https://www.token.security/blog/ai-agent-and-identity-verification-securing-the-identities-that-act-on-your-behalf); [Entro AI/NHI page](https://entro.security/ai-nhi-secrets-security/); [CSA Agentic Identity note](https://labs.cloudsecurityalliance.org/research/csa-slack-20260916-225950-csa-styled/)
- Identity pattern 3, starter risk rules: over-privileged, unused account, unused key, unrotated key. — [Okta ISPM docs](https://help.okta.com/ispm/en-us/content/topics/ispm/nhi.htm)
- Identity pattern 4, brokered secretless access: attest the workload from its environment, evaluate policy and conditions, inject a short-lived credential the caller never sees, log user plus agent. — [Aembit docs](https://docs.aembit.io/get-started/how-aembit-works/); [1Password Credential Broker](https://1password.com/blog/introducing-1password-credential-broker)
- Identity pattern 5, intent then deterministic policy then just-in-time identity, blocking on intent/action mismatch. — [Oasis AAM launch](https://www.oasis.security/blog/introducing-oasis-agentic-access-management)
- AI-security pattern 1, discovery from several surfaces: provider APIs and logs, endpoints/workstations and EDR telemetry, source code and config files, browser and network. — [MSSP Alert on Entro](https://www.msspalert.com/news/entro-extends-nhi-security-to-agentic-ai-bringing-observability-and-control-to-shadow-agents); [Astrix blog](https://astrix.security/learn/blog/securing-ai-agents-at-scale/); [Okta Agent SSO press release](https://www.okta.com/newsroom/press-releases/okta-brings-first-class-identity-to-ai-agents-with-agent-sso/)
- AI-security pattern 2, a gateway or proxy on every tool call with per-tool, per-verb policy and server allowlists. — [SentinelOne agentic blog](https://www.sentinelone.com/blog/prompt-security-for-agentic-ai/); [Prisma AIRS 3.0 blog](https://www.paloaltonetworks.com/blog/2026/03/prisma-airs-3-0-autonomous-ai/); [DRJ on Noma](https://drj.com/industry_news/noma-launches-agentic-access-control-to-govern-ai-agents-and-mcp-servers-across-the-enterprise/)
- AI-security pattern 3, step-typed activity logs linked to inventory, and scanning of skills, MCP servers and agent code before admission. — [Zenity AIDR docs](https://docs-next.zenity.io/user-guide/ai-detection-response); [Prisma AIRS 3.0 blog](https://www.paloaltonetworks.com/blog/2026/03/prisma-airs-3-0-autonomous-ai/); [CyberScoop on SandyClaw](https://cyberscoop.com/okta-acquires-permiso-security-ai-identity-threat-detection/)
- Limits of detection: classifier guardrails from several vendors were bypassed in published research; LLM-judge guardrails were bypassed at a reported 99%; a NIST scientist argues finite guardrails are provably incomplete. — [Promptfoo vulnerability DB](https://www.promptfoo.dev/lm-security-db/vuln/llm-guardrail-evasion-eae1e2e8); [Cybersecurity News](https://cybersecuritynews.com/gaps-in-cloud-based-llm-guardrails/); [CSA research note](https://labs.cloudsecurityalliance.org/research/csa-research-note-nist-ai-guardrail-incompleteness-20260615/)
- Market consolidation in 2026, all verified above: Google-Wiz (closed 11 March), Cisco-Astrix (announced 4 May, reported complete 29 June), SailPoint-Entro (closed 29 June), Cyera-Oasis (announced 28 July, reported complete September), Okta-Permiso (announced 30 July, reported closed 26 August); earlier, Palo Alto-Protect AI, SentinelOne-Prompt Security, Check Point-Lakera. — sources in the respective sections

### Inferences
Safeguards an always-on defensive agent holding sensitive access should apply to itself, each traceable to findings above:
- Register itself in its own inventory as a privileged non-human identity with a named human owner, declared purpose, permitted tools and expiry (CSA registry; Token; Okta).
- Hold no standing secrets in model context. Put a deterministic broker between the model and credentials; inject at call time; issue task-scoped tokens with no self-refresh (1Password; Aembit).
- Split sessions by the Rule of Two: the component that reads untrusted content (tickets, logs, web pages, repository text, tool descriptions) should not also hold write credentials and an outbound channel. Where all three are needed, require human approval or a fresh context.
- Default to read-only, out-of-band collection (Orca, Cyera pattern); make write actions a fixed menu of pre-deployed, revertible, versioned operations (Wiz Response Actions).
- Keep policy decisions outside the model: the model may propose intent, a deterministic engine allows or denies, and an action that does not match the stated intent is blocked (Oasis; OWASP LLM06).
- Separate proposer from verifier: the fix is confirmed by the next independent scan, never by the agent that made it (Wiz).
- Allow "do nothing / downgrade severity" as a legitimate outcome, and require human approval for high-impact, destructive or goal-changing actions; never ship a flag that bypasses confirmation (OWASP ASI01, ASI02; CSA).
- Pin and scan its own supply chain: skills, MCP servers and tool definitions allowlisted, version-pinned, scanned before admission, and re-checked for change between sessions (OWASP ASI04; ATLAS tool-poisoning techniques; Prisma AIRS; SandyClaw).
- Log every step with type (user message, trigger, retrieval, tool call, model message), full tool arguments, the agent identity and the delegating human, in an append-only store the agent cannot edit (Zenity; NIST questions on tamper-proof logging; OWASP ASI09).
- Treat memory as an attack surface: record provenance for anything persisted, segment it, and expire entries from untrusted sources (OWASP ASI06).
- Condition its own access on its own health: if the host fails a posture check, the broker stops issuing credentials (Aembit access conditions).
- Have an external kill switch and rate limits or circuit breakers that do not depend on the agent's cooperation (Okta, Zenity, OWASP ASI08/ASI10).
- Do not use the same model as the only judge of its own safety; treat injection detectors as one layer, since published research shows they can be evaded (HiddenLayer; Unit 42; Vassilev).
- Flag any outbound URL or destination not on a known list as possible exfiltration (Lakera `unknown_links`).
- Monitor itself the way it monitors other identities: baseline its own credential use and alert on deviation, combining posture and behaviour for confidence (Permiso/Okta fusion; Entro NHIDR).

### Gaps
- Pricing units are public only for Wiz (per workload), Sysdig (per host), Upwind (per node-workload, no price) and Okta Agent SSO (bundled); every identity and AI-security vendor here is quote-only in what I found.
- Trigger model is "continuous" in nearly all vendor copy with no stated intervals; only Wiz documents event-plus-schedule triggers for workflows.
- Autonomy levels are rarely specified. Only Wiz (Slack approval, PR review, next-scan verification) and 1Password (human approval by default, no refresh tokens) describe concrete gates.
- Independent, non-competitor evaluations of the NHI and AI-runtime products were not found; most criticism located is from competitors (Salt, Varonis, ARMO) or analysts commenting on deals (KuppingerCole). Latio Tech's reports were only seen quoted by vendors; tl;dr sec coverage was not located in this pass.
- Several facts rest on search-result summaries rather than opened pages, marked "(search summary)" above; the Okta-Permiso close date, Cisco-Astrix completion date and Cyera-Oasis completion date are the ones most worth re-checking against the primary newsroom posts.
