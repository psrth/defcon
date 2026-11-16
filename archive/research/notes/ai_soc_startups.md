# AI SOC analyst / agentic security-operations startups: product-design notes (as of 12 Nov 2026)

Reading notes for the report writer:
- Nearly all architecture detail in this market is vendor-described. The one substantial independent source found is Software Analyst Cyber Research (SACR), "AI SOC Technoscope Series: The AI SOC Market, 2026 (Part 2)", 30 Jul 2026, which states it is "purely independent, with no vendor relationship influencing any rankings". It is an analyst assessment based on briefings, demos and about 20 practitioner interviews, not a hands-on lab test.
- Items marked "(search snippet)" come from search-result summaries of a page I did not open in full; treat them as lower confidence than items from pages I fetched.
- Several pages returned 403/404/paywall (Simbian Business Wire release, Omdia note on Cribl/Radiant, ChannelE2E on 7AI, French Tech Journal on Qevlar, SiliconANGLE on Exaforce). Those are flagged in Gaps.
- No Reddit (r/cybersecurity, r/blueteamsec), tl;dr sec, or primary Gartner/Forrester text was retrieved. Searches for practitioner complaints returned only vendor and comparison-site content.

---

## 1. Dropzone AI

### Takeaway
Dropzone is the clearest example of the "no playbooks, plan-per-alert, show every query" design: a multi-agent system following a named investigation method (OSCAR), with a per-tenant memory of environment facts, read-only by default. SACR rates it strong on evidence transparency but weak as a remediation layer.

### Cited Findings
- Investigation method: SACR describes Dropzone as a "multi-agent platform following the OSCAR methodology (Obtain, Strategize, Collect, Analyze, Report)" and says "Not bound by strict playbook rules, the system reasons through an investigation dynamically." — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- Transparency: it "exposes the agent's action graph, findings, raw API queries." — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- Memory: SACR names a "Context Graph and custom strategies" that "encode environment-specific facts and exceptions". — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- Memory (vendor): context memory builds institutional knowledge about the environment; analysts can add to it in natural language (example: recording IP ranges used for dev/test so related false positives are triaged correctly) (search snippet). — [Dropzone blog](https://dropzone.ai/blog/context-memory-ai-soc-analyst)
- Memory (third party): a SANS First Look (June 2025) describes context memory as learning details from investigations and reusing them to improve later ones (search snippet; SANS First Looks are vendor-sponsored). — [SANS First Look PDF](https://content.dropzone.ai/hubfs/Dropzone-AI-SANS-First-Look-Product-Overview.pdf)
- Tuning levers: a Dropzone post describes three levers for customising the agent: "Scope of Work, Authorization, and Business Context." — [Dropzone blog index](https://dropzone.ai/blog/context-memory-ai-soc-analyst)
- Hallucination controls (vendor): work is split across independent expert modules with limited scope, each grounded in sources such as product documentation; modules pull current data (internal systems, threat intel, WHOIS, NVD); reports link conclusions to raw evidence; security experts manually review investigations for quality; continuous sandbox/lab testing. — [Dropzone security page](https://dropzone.ai/security-privacy-trust)
- Autonomy: "We default to read-only access." Write access (e.g. ticketing) is opt-in. Containment actions (quarantine endpoint, disable credentials, block IP) exist and "are completely configurable." — [Dropzone security page](https://dropzone.ai/security-privacy-trust)
- Roles: Administrator, Member, and "Restricted Read Only" (no ad-hoc chat). — [Dropzone security page](https://dropzone.ai/security-privacy-trust)
- Deployment: dedicated single tenant per customer in AWS ("no data co-mingling"), isolated subnet with default-deny security groups; default region us-west-2, EU region on request; optional on-prem connector that does not persist data. — [Dropzone security page](https://dropzone.ai/security-privacy-trust)
- Models: uses "LLM-as-a-service providers like Anthropic, Azure OpenAI, Perplexity, and others"; "No customer data is used to train Dropzone AI or sub-processors' models"; providers are contractually barred from retaining data beyond query processing. — [Dropzone security page](https://dropzone.ai/security-privacy-trust)
- Data protection: EBS encryption with KMS (AES-256), TLS 1.2+, investigation data kept until contract end, operational logs 30 days, SOC 2 Type 2, annual third-party pentest (the cited one is December 2024). — [Dropzone security page](https://dropzone.ai/security-privacy-trust)
- Beyond triage: SACR credits "role-based SOC coverage (hunting, threat intel, detection engineering)". Dropzone blog teasers claim a federated hunt in about 1 hour and a CISA hunt directive in 5h30m versus 5 days (vendor claims). — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai); [Dropzone blog index](https://dropzone.ai/blog/context-memory-ai-soc-analyst)
- Pricing: list price from $36,000/year per "AI analyst", covering up to 4,000 full investigations/year (about $9 per investigation) (search snippet). A competitor-written page says Dropzone has since moved to quote-based and "channel-only" selling; unverified. — [Dropzone pricing](https://dropzone.ai/pricing); [Intezer comparison page (competitor-written)](https://intezer.com/guides/soc-as-a-service/dropzone-ai)
- Vendor claims: 85% reduction in manual investigation work; a Cloud Security Alliance study with 148 analysts in which 94% rated AI more positively (vendor-reported, search snippet). — [Dropzone blog index](https://dropzone.ai/blog/context-memory-ai-soc-analyst)
- PoC pattern: an MSSP case study describes parallel evaluation: 100 alerts through Dropzone, 100 through human analysts, compare (search snippet). — [Dropzone case study PDF](https://content.dropzone.ai/hubfs/Dropzone-AI-Case-Study-Leading-European-MSSP.pdf)
- Funding: a $37M round is reported by BankInfoSecurity (headline only, search snippet). — [BankInfoSecurity](https://www.bankinfosecurity.com/dropzone-ai-gets-37m-to-build-out-cyber-ai-agent-ecosystem-a-29061)
- Independent criticism: SACR says "narrower authority and less mature governance limit" its use as a primary remediation layer; diligence items are "Action breadth, approval chains, retry behavior, outcome verification." — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)

### Inferences
- The design worth borrowing is the three separate configuration surfaces (what alerts it may take, what tools/actions it may use, what it knows about the business), plus exposing raw API queries next to each finding.
- "Expert modules grounded in product documentation" suggests per-tool sub-agents primed with the tool's own docs, which is a cheap way to cut query-syntax hallucination.

### Gaps
- Prompt-injection defences: not addressed on the security page.
- How integration API keys are stored: not stated (only generic at-rest encryption).
- Bring-your-own-model: not addressed.
- How the memory is stored, retrieved, expired or audited: not found.
- Current total funding and customer count: not verified.

---

## 2. Prophet Security

### Takeaway
Prophet sells a plan-as-it-goes investigator plus a Threat Hunter and a detection-tuning agent, priced per investigation. SACR's notable design points are backtesting, rate limits and reversible detection changes; its main caveat is thin independent production evidence.

### Cited Findings
- Approach (vendor): built to investigate "using flexible, explainable reasoning, not rigid playbooks"; it "Autonomously investigates alerts from across your security stack, collects evidence, and delivers findings in plain English." — [Prophet Series A post](https://www.prophetsecurity.ai/blog/prophet-security-raises-30-million-series-a-led-by-accel)
- Threat Hunter: "Proactively surfaces suspicious patterns and helps form lines of inquiry across disparate systems." — [Prophet Series A post](https://www.prophetsecurity.ai/blog/prophet-security-raises-30-million-series-a-led-by-accel)
- Detection Advisor (also labelled "AI Detection Engineer" on the site): improves "detection coverage and reduce alert noise based on actual telemetry, not guesswork." — [Prophet Series A post](https://www.prophetsecurity.ai/blog/prophet-security-raises-30-million-series-a-led-by-accel)
- SACR: credits "Backtesting, rate limits, and reversible detections"; lists Prophet among vendors with durable case objects carried from evidence to closure and among those that query source systems directly instead of centralising logs. — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- SACR caveat: "broader independent production evidence across customers and multiple response domains remains the principal diligence item." — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- Integrations: "200+ out-of-the-box integrations" (vendor). — [Prophet Series A post](https://www.prophetsecurity.ai/blog/prophet-security-raises-30-million-series-a-led-by-accel)
- Managed wrapper: "Watchtower", a "24x7x365 human-in-the-loop service". — [Prophet Series A post](https://www.prophetsecurity.ai/blog/prophet-security-raises-30-million-series-a-led-by-accel)
- Pricing: per investigation, no data-ingest fees (vendor); a comparison site lists an AWS Marketplace entry tier of $50,000/year for 5,000 investigations and $10 per extra investigation (search snippet, unverified). — [Prophet pricing-models post](https://www.prophetsecurity.ai/blog/ai-soc-pricing-models); [tech-insider comparison](https://tech-insider.org/prophet-security-vs-dropzone-ai-vs-radiant-security-2026/)
- Vendor claims: over 1 million investigations in six months (search snippet); Cabinetworks cut investigation time "from hours to minutes". — [Newswire release, Feb 2026](https://www.newswire.ca/news-releases/prophet-security-accelerates-the-agentic-ai-soc-movement-with-strategic-investments-from-amex-ventures-and-citi-ventures-898111640.html); [Prophet Series A post](https://www.prophetsecurity.ai/blog/prophet-security-raises-30-million-series-a-led-by-accel)
- Funding: $30M Series A, July 2025, led by Accel with Bain Capital Ventures; strategic investment from Amex Ventures and Citi Ventures announced 25 Feb 2026, size undisclosed. — [Business Wire](https://www.businesswire.com/news/home/20250729681026/en/Prophet-Security-Raises-$30M-Series-A-Announces-Industrys-Most-Comprehensive-Agentic-AI-SOC-Platform-to-Transform-Security-Operations); [Pulse 2.0](https://pulse2.com/prophet-security-strategic-investment-from-amex-ventures-and-citi-ventures-to-advance-agentic-ai-soc-platform)
- Conflict: total funding is listed as $41M by one aggregator and $55.3M by another. — [StartupHub](https://www.startuphub.ai/startups/prophet-security); [Caplight](https://www.caplight.com/company/prophet-security)
- Criticism: a TechRepublic piece on the Series A is headlined "Why Experts Say It Could Fail Spectacularly" (headline only, search snippet; argument not read). — [TechRepublic](https://www.techrepublic.com/article/news-30m-ai-promises-to-fix-cybersecurity/)

### Inferences
- "Backtesting" and "reversible detections" imply the detection-tuning agent replays proposed rule changes against history and ships changes that can be undone, which is the right model for any agent that edits detection content.
- Rate limits on agent actions are a simple blast-radius control an open-source harness can copy directly.

### Gaps
- Step-by-step investigation internals, memory design, feedback loop, deployment model, credential handling, prompt-injection handling: not found. A comparison site notes Prophet and 7AI do not publish technical documentation (search snippet).

---

## 3. 7AI

### Takeaway
7AI's design is a dispatcher that classifies an alert by domain and fans it out to many narrow agents ("swarming"), sold as software, managed service or through partners. SACR rates it highly on graduated authority and transparent reasoning but notes a young response catalogue.

### Cited Findings
- Architecture: "swarming agents" categorise alerts (cloud, email, identity, EDR) and then dispatch the appropriate agent; agents do "non-human work" such as enriching signals, triaging alerts, searching for known threats and correlating telemetry. — [SecurityWeek](https://www.securityweek.com/agentic-security-firm-7ai-raises-130-million/)
- A third-party profile counts 60+ specialised agents across endpoint, identity, cloud, email and network (search snippet; not confirmed in 7AI's own material). — [AppSecSanta profile](https://appsecsanta.com/7ai)
- SACR: Innovator; "Strong in graduated authority and transparent agent reasoning"; has "a younger response catalog than the mature orchestration leaders"; context layer is called "Enterprise Insights"; queries source systems directly; offered as software, managed service and partner delivery. — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- Vendor claims: more than 2.5 million alerts processed and over 650,000 investigations in about ten months (search snippet); CEO says agents complete investigations "in minutes at a speed, accuracy, and consistency" hard for humans to match. — [Business Wire](https://www.businesswire.com/news/home/20250730465750/en); [SecurityWeek](https://www.securityweek.com/agentic-security-firm-7ai-raises-130-million/)
- Funding: $130M Series A (Dec 2025) led by Index Ventures with Blackstone Innovations Investments; Greylock, CRV, Spark from the seed; $166M total; founded 2024 by Cybereason co-founders Lior Div and Yonatan Striem-Amit; "channel-first" go-to-market. — [SecurityWeek](https://www.securityweek.com/agentic-security-firm-7ai-raises-130-million/)

### Inferences
- The route-then-specialise pattern (classify alert domain, then hand to narrow agents with small tool sets) is common to 7AI, Dropzone and Torq and seems to be the default answer to tool-overload and hallucination.

### Gaps
- No technical documentation found: memory internals, approval gates, credential handling, prompt-injection handling, pricing, deployment options all not found. ChannelE2E coverage returned 403.

---

## 4. Torq (HyperSOC / Socrates)

### Takeaway
Torq is a hyperautomation (SOAR-descended) platform that put an LLM planner, Socrates, on top of deterministic workflows: the planner decides whether a step should be agentic or a fixed workflow. It is the best-funded independent in this set.

### Cited Findings
- Architecture: "Torq HyperAgents are coordinated by Socrates", the agentic orchestrator, which coordinates specialised agents through investigation, evidence gathering and summary (search snippet). — [NHI Mgmt Group overview](https://nhimg.org/understanding-torq)
- SACR: "Socrates is positioned as a planning layer that chooses between agentic and deterministic steps"; Torq has a "memory store"; uses durable case objects; SACR treats vendor metrics such as "60x increase in triage velocity" as "validation targets", and notes claims depend on integration quality and historical data. — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- HyperSOC-2o launched in 2025 with multi-agent retrieval, investigation and root-cause capabilities after Torq acquired Revrod; Torq describes it as featuring a multi-agent system and native MCP support (search snippet, vendor claim of "first"). — [The Stack](https://www.thestack.technology/soc-puppets-how-torq-wants-to-automate-security/); [Torq company page](https://torq.io/company/)
- Analyst recognition as relayed by Torq: Gartner named it "Company to Beat in AI SOC Agents for Threat Investigation" in May 2026, citing "combination of deterministic and agentic reasoning, multi-agent system, and model context protocol integration" (vendor's framing of a Gartner document I did not read). — [Torq blog](https://torq.io/blog/gartner-ai-vendor-race-company-to-beat)
- Funding: $140M Series D, January 2026, led by Merlin Ventures, $1.2B valuation, about $332M total. — [ExecutiveBiz](https://www.executivebiz.com/articles/torq-raises-140m-series-d-funding-round); [Torq company page](https://torq.io/company/)

### Inferences
- The hybrid "LLM plans, deterministic workflow executes" split is the most reusable idea here: write actions run through pre-built, tested, parameterised workflows, so the model chooses what to do but cannot improvise how a destructive action is carried out.

### Gaps
- Approval-gate specifics, credential vaulting, prompt-injection handling, pricing unit, deployment options: not found in the sources retrieved.

---

## 5. Exaforce

### Takeaway
Exaforce argues an LLM alone is the wrong tool: it puts a semantic data model (entity resolution), statistical/behavioural models and a knowledge model in front of the LLM, and does its own detection, not only triage of others' alerts.

### Cited Findings
- Architecture (vendor): a "multi-model" engine blending LLMs with semantic and behavioural models. The Semantic Model "resolves entities and relationships across disparate tools to eliminate duplicate alerts"; the Behavioral Model separates anomalous from expected activity; the Knowledge Model combines this with business rules to mark false positives "with supporting evidence" (search snippet from product page mirror). — [Business Wire](https://www.businesswire.com/news/home/20250417995309/en); [SiliconANGLE](https://siliconangle.com/?p=693244)
- Agents: "Exabots" split by function: Detect, Triage, Investigate, Respond (search snippet). — [CyberSecTools profile](https://cybersectools.com/companies/exaforce)
- SACR: Innovator; "Knowledge-graph-based context"; queries source systems directly; durable case objects; "Automated rollback or compensating actions remain less mature." — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- Funding: $75M Series A, April 2025, led by Khosla Ventures, Mayfield and Thomvest. — [Business Wire](https://www.businesswire.com/news/home/20250417995309/en)
- Vendor claim: 10x productivity (vendor marketing, search snippet). — [Business Wire](https://www.businesswire.com/news/home/20250417995309/en)

### Inferences
- Doing entity resolution and baseline statistics in ordinary code before any LLM call is cheaper, repeatable and removes a class of hallucination (the model never has to guess whether two identifiers are the same principal). This matches the Simbian benchmark finding that raw models in a simple loop do poorly.

### Gaps
- Autonomy and approval model, memory/feedback, credentials, prompt injection, pricing, deployment: not found. The SiliconANGLE article URL I tried returned 404.

---

## 6. Legion Security

### Takeaway
Legion's distinct idea is learning by demonstration: a browser extension records how the team's analysts actually investigate, and vision models turn those recordings into replayable agent workflows, so no API integrations are required.

### Cited Findings
- Product: a "browser-native AI Security Operations Center (SOC) companion"; relies on "vision models and a lightweight browser extension" to capture investigation patterns; works with any browser-accessible tool, including SIEMs, threat intel tools, email and homegrown systems. — [SecurityWeek](https://www.securityweek.com/legion-emerges-from-stealth-with-38-million-in-funding/)
- Learning: records analysts' decision-making and presents captured workflows to the team for optimisation; "fully trained within your environment, by your team, for your team" (CEO). — [SecurityWeek](https://www.securityweek.com/legion-emerges-from-stealth-with-38-million-in-funding/)
- Autonomy: can investigate and respond "under human supervision or completely autonomous." — [SecurityWeek](https://www.securityweek.com/legion-emerges-from-stealth-with-38-million-in-funding/)
- Funding: $38M seed plus Series A announced 30 Jul 2025, led by Coatue, with Accel and Picture Capital; founded 2024 by Microsoft Sentinel and Cambridge AI research alumni. Calcalist reports the Series A portion as $30M (search snippet). — [SecurityWeek](https://www.securityweek.com/legion-emerges-from-stealth-with-38-million-in-funding/); [Calcalist](https://www.calcalistech.com/ctechnews/article/bkqidkwdeg)
- Conflict: SecurityWeek says New York City; other coverage calls it Tel Aviv-based. — [SecurityWeek](https://www.securityweek.com/legion-emerges-from-stealth-with-38-million-in-funding/); [Globes](https://en.globes.co.il/en/article-1001517636)
- Vendor/investor claim: up to 90% cut in investigation and response time (investor quote, search snippet). — [Newswire release](https://www.newswire.com/news/legion-emerges-from-stealth-with-38m-to-redefine-ai-driven-security-22614382)
- Traction claim: adoption among Fortune 500 organisations in energy, finance and healthcare; none named. — [SecurityWeek](https://www.securityweek.com/legion-emerges-from-stealth-with-38-million-in-funding/)

### Inferences
- Recording-to-workflow gives determinism and team-specific procedure for free, at the cost of brittleness to UI changes and of the agent acting inside a logged-in analyst browser session (it inherits that human's full permissions). That session-inheritance is the opposite of least privilege and would need a different answer in a headless harness.
- The portable idea: capture how a human resolved an alert as a reusable, reviewable procedure, and let the team approve it before the agent may run it unattended.

### Gaps
- Not profiled in the SACR text I could read. Data handling of recordings, credential handling, prompt injection, pricing, published accuracy: not found.

---

## 7. Conifers.ai (CognitiveSOC)

### Takeaway
Conifers describes a "mesh" of role-specific agents and, since May 2026, a single platform spanning hunting, detection engineering, investigation and remediation with customer-set agent authority that is meant to widen as trust grows. Almost everything found is vendor-derived.

### Cited Findings
- Architecture: a "mesh-agentic architecture" with separate agent roles for triage, investigation, response, learning and communication (directory listing, vendor-derived, search snippet). — [CyberSecTools listing](https://cybersectools.com/tools/conifersai-cognitivesoctm)
- May 2026 launch: platform intended to unify the full SOC workflow, treating threat hunting, detection engineering, investigation and remediation as connected functions; customers set the scope and authority of agents, with autonomy expanding as confidence grows; sits on top of existing tools with more than 60 integrations; each agent action carries a reasoning chain and evidence trail (search snippet). — [SecurityBrief](https://securitybrief.co.uk/story/conifers-launches-ai-platform-to-unify-soc-workflow)
- A Hacker News article naming CognitiveSOC as a mesh-architecture example reads as promotional content (search snippet assessment). — [The Hacker News](https://thehackernews.com/2025/10/the-ai-soc-stack-of-2026-what-sets-top.html)

### Inferences
- A dedicated "learning" agent and "communication" agent as separate roles (apart from triage/investigate/respond) is a reasonable decomposition: one owns memory updates, one owns human-facing messages.

### Gaps
- Funding, pricing, deployment, memory internals, accuracy numbers, independent assessment, prompt injection, credentials: not found. Not in the SACR text I could read.

---

## 8. Intezer (Forensic AI SOC)

### Takeaway
Intezer runs a fixed, expert-designed workflow first and only escalates to a free-roaming agent when the workflow cannot reach a confident verdict; its evidence comes from real forensic tooling (sandboxing, code-similarity, memory analysis) more than from LLM reasoning. Pricing is by endpoint count with unlimited triage.

### Cited Findings
- Two-stage pipeline (vendor): stage 1 is an "AI Workflow", a "structured triage process designed by security experts and executed with strict consistency", with AI applied "only at key decision points, not as the driver of the entire investigation"; well-defined alerts are resolved there. Stage 2, the AI Agent, activates "only when the Workflow cannot reach a high-confidence verdict", inherits all evidence already collected and picks tools based on it. — [Intezer blog](https://intezer.com/blog/building-effective-ai-for-the-soc-how-intezer-forensic-ai-soc-follows-anthropics-best-practices)
- Agent tools: dynamic SIEM queries, EDR/XDR telemetry lookups, identity-provider investigation, process ancestry correlation, a historical alert database, code-similarity ("Code DNA") malware lineage, host/memory/file forensics. — [Intezer blog](https://intezer.com/blog/building-effective-ai-for-the-soc-how-intezer-forensic-ai-soc-follows-anthropics-best-practices)
- Oversight: analysts can "verify, guide, and override conclusions"; "Every action is logged, justified, and traceable." — [Intezer blog](https://intezer.com/blog/building-effective-ai-for-the-soc-how-intezer-forensic-ai-soc-follows-anthropics-best-practices)
- SACR: "LLMs contribute to analysis, but Intezer describes a compartmentalized design"; autonomy ranges from read-only recommendation to automated response, governed by policy, asset criticality and privilege; offers customer-built extensions, custom agents and MCP server access; regional data tenancy. — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- Pricing: based on EDR licence count, not alert volume, with unlimited triage. — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- Vendor claims: triages 100% of alerts, escalates fewer than 2%, 98% verdict accuracy (search snippet). Conflict: one source says sub-minute triage, a March 2026 release says two-minute average. — [Gartner Peer Insights listing](https://www.gartner.com/reviews/product/intezer-autonomous-soc-platform); [Help Net Security](https://www.helpnetsecurity.com/2026/03/19/intezer-ai-soc-platform-expanded-capabilities/)
- Research (vendor): its 2026 report, on more than 25 million alerts, says nearly 1% of real incidents traced to lowest-severity alerts (search snippet). — [VMblog](https://vmblog.com/news/intezer-research-finds-enterprises-miss-dozens-of-real-threats-each-year-by-ignoring-low-severity-alerts/)
- March 2026: launched "Workflows", a native automation and response builder (search snippet). — [Cyber Magazine](https://cybermagazine.com/globenewswire/3347709)
- Independent criticism: SACR found approvals, rollback, audit export and outcome verification under-evidenced; Intezer and Qevlar "provide strong evidence assembly and reasoning with narrower governed-remediation depth." Intezer's own post about the report repeats that finding (search snippet). — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai); [Intezer on SACR](https://intezer.com/blog/sacr-ai-soc-report)

### Inferences
- "Cheap deterministic path first, agent only on low confidence" controls cost, latency and variance at once, and gives a natural eval split (workflow-resolved vs agent-resolved).
- Pricing by protected asset instead of per investigation removes the customer's incentive to withhold low-severity alerts, which matters given the "1% of incidents hide in low severity" claim.

### Gaps
- How confidence is computed, verdict categories, evaluator design, memory: the blog gives none. No independent audit of the 98% figure found. Prompt injection and credential handling: not found.

---

## 9. Simbian

### Takeaway
Simbian contributes the most public evaluation work: an LLM leaderboard for alert investigation and a 2026 benchmark showing frontier models in a bare ReAct loop miss most attack evidence, which it uses to argue the harness matters more than the model. Its product pairs staged autonomy with a shared "Context Lake".

### Cited Findings
- Context Lake: the shared data layer connecting its agents for SOC, pentesting and threat hunting (search snippet). — [SecurityBrief](https://securitybrief.co.uk/story/simbian-touts-ai-soc-growth-as-automation-race-intensifies)
- SACR on memory: "It stores supplementary organizational knowledge and feedback rather than raw logs." — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- SACR on autonomy: "an autonomy progression that starts in read-only and can move toward containment under customer policy"; multi-tenant design "structurally compatible with MDR delivery"; production proof described as thinner than capability claims. — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- Vendor claim: agents can resolve up to 90% of alerts without humans (search snippet). — [SecurityBrief](https://securitybrief.co.uk/story/simbian-touts-ai-soc-growth-as-automation-race-intensifies)
- AI SOC LLM Leaderboard (June 2025): scores LLMs on end-to-end alert investigation using Simbian's agent framework; Simbian says its agent beat more than 95% of 100-plus human analysts in its own "AI SOC Championship" (vendor claim, search snippet). — [Business Wire, June 2025](https://www.businesswire.com/news/home/20250612762313/en)
- Cyber Defense Benchmark (April 2026): tests agents on finding MITRE ATT&CK chains in real attack telemetry; models from Anthropic, OpenAI, Google and open-weight providers run in a simple ReAct loop; headline is that none passed. Press version: 11 models, best (Claude Opus 4.6) found on average 46% of attack evidence per tactic (search snippet). — [SecurityBrief US](https://securitybrief.news/story/simbian-cyber-defence-benchmark-finds-all-11-ai-models-fail); [MSSP Alert](https://www.msspalert.com/news/new-simbian-benchmark-shows-cyber-defense-limits-of-ai-models)
- Paper-summary version: 5 models, 26 campaigns, 98 runs, built from 106 real attack procedures in the OTRF Security-Datasets corpus (86 ATT&CK sub-techniques); pass means at least 50% recall on every tactic; Opus 4.6 cleared it on 5 of 13 tactics, the other four models on none (search snippet of a third-party paper summary). — [Moonlight review](https://www.themoonlight.io/en/review/cyber-defense-benchmark-agentic-threat-hunting-evaluation-for-llms-in-secops)
- Conflicts: model count (11 vs 5), tactic count (12 vs 13) and a CEO quote of a 4.49% best score versus the 46% figure differ between sources; likely different metrics or paper versions, unresolved. — [Business Wire, April 2026](https://www.businesswire.com/news/home/20260428509405/en/Simbian-Publishes-Worlds-First-Cyber-Defense-Benchmark-Finds-Frontier-LLMs-Alone-Do-Poor-Job-at-Attack-Discovery)
- Cost note: one report says Opus 4.6 found three times as many flags as Gemini 3 Flash at about 100 times the cost (search snippet). — [TechIntelPro](https://techintelpro.com/news/ai/enterprise-ai/simbian-benchmark-finds-frontier-llms-fail-at-cyber-defense-out-of-the-box)

### Inferences
- The benchmark's construction (replay public attack datasets, hide flags per ATT&CK tactic, score recall per tactic, track cost) is directly reusable as an open eval for a defensive harness, since OTRF Security-Datasets is public.
- A vendor showing that bare models fail is self-serving, but it is consistent with every other vendor's choice to wrap models in structure.

### Gaps
- The arXiv paper itself was not located or read; Business Wire returned 403. Funding, pricing, deployment, prompt injection and credential handling: not found.

---

## 10. Qevlar AI

### Takeaway
Qevlar markets the least LLM-centric design: a deterministic graph engine that turns each alert into an evidence graph, with LLMs confined to narrow sub-tasks, and context changes tested against past investigations before they apply. It offers self-hosted and sovereign deployment.

### Cited Findings
- Architecture: SACR describes a "deterministic, graph-based investigation engine" that converts alerts into evidence graphs, with a non-copilot posture. — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- KuppingerCole: uses "Graph AI" linking alerts, entities and activities in a connected investigative database "while maintaining deterministic core reasoning with narrowly scoped AI tasks" (search snippet). — [KuppingerCole](https://www.kuppingercole.com/vendors/qevlar)
- Company statements reported by French Tech Journal: "pure Bayesian modeling" in parts of the product; "at the core, the brain is what we call a graph AI"; the article standfirst is "Knowing when not to use an LLM" (17 Mar 2026; body paywalled). — [French Tech Journal](https://www.frenchtechjournal.com/putting-out-the-fire-and-finding-what-started-it-qevlar-ais-bet-on-autonomous-security-intelligence/)
- Context: structured inputs (VIP lists, trusted domains) plus inferred context; "proposed changes are tested against historical investigations." — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- Autonomy: unattended automation for low-risk cases; higher-impact containment stays approval-gated; actions are "constrained by controlled workflows and customer policy." — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- Deployment: SaaS, bring-your-own-cloud, or self-hosted/sovereign. — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- Vendor claims: Tier-2/3 depth investigation in under 3 minutes; 99.8% accuracy versus 97% for humans; 10x time reduction (unverified, search snippet). — [TAMradar](https://www.tamradar.com/funding-rounds/qevlar-ai-series-a-30m)
- Funding: $30M Series A (March 2026) co-led by Partech and Forgepoint with EQT Ventures; an earlier $14M round led by EQT Ventures and Forgepoint; about $44M total. One aggregator lists only $30M. — [TAMradar](https://www.tamradar.com/funding-rounds/qevlar-ai-series-a-30m); [Pulse 2.0](https://pulse2.com/qevlar-ai-14-million-raised-for-autonomous-ai-soc-analysts)

### Inferences
- Regression-testing a memory or context change against historical investigations before accepting it is the best answer found to "how do you stop analyst feedback from quietly degrading the agent".
- Representing an investigation as a typed evidence graph (not a chat transcript) makes verdicts reproducible and diffable.

### Gaps
- Detail of the graph schema, how Bayesian scoring combines evidence, pricing, credentials, prompt injection: not found. "Hallucination-free" is a vendor framing with no independent test found.

---

## 11. Radiant Security (technology assets acquired by Cribl, August 2026)

### Takeaway
Verified: on 19 Aug 2026 Cribl announced it had acquired Radiant's AI SOC technology assets (intellectual property), not the company as a whole; the fate of Radiant's standalone product, customers and team was not stated. Design-wise Radiant generated triage logic per alert, cached triage plans for familiar alert types, and stored logs in the customer's own S3 bucket.

### Cited Findings
- Deal: Cribl acquired "technology assets from Radiant Security's AI-native security operations center (SOC) product", including IP for autonomously triaging, investigating and resolving alerts; announced 19 Aug 2026; terms undisclosed; Cribl's second security deal of 2026 after CardinalOps in July. — [Cribl press release](https://cribl.io/news/cribl-advances-ai-powered-security-operations-with-new-ai-soc-acquisition/)
- Structure confirmed by counsel's notice: Paul Hastings advised Cribl "on its acquisition of Radiant Security's technology assets" (search snippet). — [Paul Hastings](https://www.paulhastings.com/news/paul-hastings-advises-cribl-on-its-acquisition-of-radiant-securitys-technology-assets)
- Integration: Cribl is adapting the technology to run as an application on its telemetry data platform; more was promised for CriblCon, 28 Sep 2026. The release does not say what happens to Radiant's team or customers. — [Cribl press release](https://cribl.io/news/cribl-advances-ai-powered-security-operations-with-new-ai-soc-acquisition/)
- Open questions noted by a competitor's write-up: future of the standalone platform, existing contracts, support commitments, integration roadmap (search snippet; competitor-authored). — [D3 Security blog](https://d3security.com/blog/cribl-acquires-radiant-security-ai-soc/)
- Design: "AI SOC capabilities generate custom triage logic on the fly for each alert" instead of pre-built playbooks; investigations run directly against telemetry wherever it resides. — [Cribl press release](https://cribl.io/news/cribl-advances-ai-powered-security-operations-with-new-ai-soc-acquisition/)
- SACR (written before the deal): three components (AI triage, integrated response actions, log management); "Context Memory" stores customer-specific context and "triage plans are reused for familiar alerts"; findings trace to the queries behind them; "one-click actions and limited zero-click automation for approved scenarios"; "reversibility depends on the underlying source system and action type"; bring-your-own-bucket log storage in customer-owned S3; "predictable pricing"; its "autonomy-governance model remains less mature". — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- Pricing: not published; comparison sites describe it variously as flat-rate and as alert-volume-based (conflicting, unverified, search snippet). — [tech-insider comparison](https://tech-insider.org/prophet-security-vs-dropzone-ai-vs-radiant-security-2026/)

### Inferences
- An asset sale to a data-pipeline vendor, less than a month after SACR ranked the product, suggests standalone triage is hard to sustain as a business and is being absorbed into whoever owns the telemetry.
- Caching a generated triage plan per alert type gives consistency across repeats of the same alert and lets a human review the plan once.

### Gaps
- Omdia's analysis of the deal returned 403. Whether Radiant continues as an entity, and customer migration terms: not found. What Cribl announced at CriblCon: not researched.

---

## 12. Tines (AI Agent action, Workbench)

### Takeaway
Tines is a workflow-automation platform that treats an agent as one more step inside a governed workflow: the agent can only call tools explicitly linked to it, parameters can be locked, and consequential actions go through a human approval page with identity and timestamp recorded. It is the best source of concrete guardrail mechanics in this set.

### Cited Findings
- Tool scoping: in the AI Agent action the agent can only invoke tools the builder explicitly linked; builders can lock specific input values on a tool so the model cannot change them (search snippet). — [Tines blog: designing AI workflows](https://www.tines.com/blog/designing-ai-workflows-principles-for-safety-and-control/)
- Governance: agents "operate within Tines workflows under the same governance as every other Action"; guidance to "enforce tool allow lists at execution time, not just at configuration time"; "Guardrail controls themselves must be tamper-resistant and not modifiable by the agent at runtime." — [Tines blog: agents your security team will approve](https://www.tines.com/blog/how-to-build-ai-agents-your-security-team-will-approve/)
- Approval: example Slack message with approve/reject/escalate; the workflow "executes only after approval, with the engineer's identity and timestamp logged"; response actions in the example are "deterministic HTTP requests against the email gateway, SIEM, IdP, and ticketing system." — [Tines blog: agents your security team will approve](https://www.tines.com/blog/how-to-build-ai-agents-your-security-team-will-approve/)
- Audit: each AI action "produces structured metadata (input tokens, output tokens, model used, duration) captured as traceable audit records." — [Tines blog: agents your security team will approve](https://www.tines.com/blog/how-to-build-ai-agents-your-security-team-will-approve/)
- Prompt injection: framed as "an attack surface to manage through input validation, tool scope restrictions", not something one control removes. — [Tines blog: agents your security team will approve](https://www.tines.com/blog/how-to-build-ai-agents-your-security-team-will-approve/)
- Model hosting: "Because Tines runs AI features on its own infrastructure, customer data stays secure and private by design"; Workbench launch material says no training or logging and data does not leave the stack (search snippet). — [Tines blog: agents your security team will approve](https://www.tines.com/blog/how-to-build-ai-agents-your-security-team-will-approve/); [PR Newswire, Workbench launch](https://prnewswire.com/news-releases/tines-launches-a-secure-and-private-ai-chat-interface-built-for-real-time-action-on-proprietary-data-302245725.html)
- Workbench: an AI chat interface (GA 2024) that can take real-time action on proprietary data through the customer's connected tools (search snippet). — [Tines: introducing Workbench](https://tines.com/blog/introducing-tines-workbench)
- January 2026: launched a governance layer for agents, copilots and MCPs, with every AI action, tool call and outcome logged (search snippet). — [Help Net Security](https://www.helpnetsecurity.com/2026/01/15/ai-in-tines/)

### Inferences
- Locked tool parameters are the most concrete anti-injection mechanism found anywhere in this study: the model decides whether to call "disable user", but the tenant, API host and scope are fixed by the builder.
- Tines is a toolkit, not a pre-trained analyst: the customer still writes the investigation logic.

### Gaps
- Whether the model ever sees credentials, BYO-model support, MCP details, pricing: not confirmed on the pages read. Not profiled in the SACR text I could read.

---

## 13. Vega and Anvilogic (detection / federated SIEM angle)

### Takeaway
Both attack the layer below triage: running detections where the data already lives instead of in one SIEM. Vega is the heavily funded newcomer; Anvilogic adds agents for the detection-engineering lifecycle, with mixed user feedback on agent consistency.

### Cited Findings
- Vega: "Security Analytics Mesh" lets teams search, analyse and detect directly against data in cloud platforms and data lakes, no migration; decouples detection from SIEM storage (search snippet). — [SiliconANGLE](https://siliconangle.com/2026/02/10/vega-lands-120m-series-b-expand-security-analytics-mesh-platform/)
- Vega per SACR: it is "not autonomous remediation in the narrow sense"; focus is detection portability, evidence and case state; confirmation required for high-impact actions. — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- Vega funding: $65M (Sept 2025); $120M Series B on 10 Feb 2026 led by Accel with Cyberstarts, Redpoint and CRV; most sources say $185M total. Conflicts: valuation reported as about $700M or about $800M; Caplight lists $333.3M raised. — [Newswire](https://www.newswire.com/news/vega-raises-120m-series-b-to-redefine-the-security-detection-and-response); [Caplight](https://www.caplight.com/company/vega-io)
- Anvilogic: agents for each stage from threat intelligence to production detections, combined with detection-as-code, ATT&CK coverage mapping and a curated detection library, running on top of any SIEM or data lake (vendor, search snippet). — [Anvilogic detection engineering](https://www.anvilogic.com/detection-engineering); [Anvilogic architecture](https://www.anvilogic.com/agentic-architecture)
- Anvilogic "Blueprints" (RSA 2026): no-code building of agents across data platforms; example workflow queries Snowflake, checks Splunk alerts and runs a CrowdStrike action through one natural-language interface (search snippet). — [Verified newsletter](https://buttondown.com/verified/archive/anvilogic-blueprints-at-rsa-2026-scaling-the-ai/)
- Anvilogic funding: $45M Series C, $85M total. — [SecurityWeek](https://www.securityweek.com/multi-data-platform-siem-anvilogic-raises-45-million/amp/)
- User criticism: a PeerSpot reviewer reports "the biggest instability has been with the AI agent", not fully used "due to inconsistent results"; another says AI-driven detection reduced false positives but ingestion needs work (search snippet). — [PeerSpot](https://origin.peerspot.com/products/comparisons/anvilogic_vs_sentinelone-singularity-ai-siem)
- Pricing: a third-party estimate of $65K to $159K per year (unverified, search snippet). — [CyberSecTools](https://cybersectools.com/tools/anvilogic)
- Adjacent: SACR notes Panther (detection-as-code lakehouse with an AI Detection Builder and AI Triage Agent, bring-your-own data lake). — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)

### Inferences
- Detection-as-code plus ATT&CK coverage mapping gives a detection-writing agent an objective target (coverage gaps) and a safe delivery path (a pull request), which suits an open-source harness that already watches the code repository.

### Gaps
- Internals of either company's detection agents (how rules are validated before deployment), published accuracy, prompt injection, credentials: not found.

---

## 14. Crogl

### Takeaway
Crogl is the self-hosted, air-gap-capable option: a knowledge graph ("knowledge engine") maps alerts onto each tool's native query schema without normalising data, and it runs against whatever LLM the customer hosts. In 2026 it announced a free enterprise tier in private preview.

### Cited Findings
- Architecture: Crogl "complements LLMs (as well as smaller models) with a knowledge graph", an "autonomous enterprise knowledge engine"; flow: alert or advisory enters the engine, is normalised and converted into an input action in the target tool's schema, then agentic orchestration runs the investigation and recommends escalation without human prompts. Disclosure: "Crogl is an Intellyx customer." — [Intellyx](https://intellyx.com/2025/08/28/rethinking-secops-with-crogl-the-central-role-of-the-knowledge-graph/)
- Data access: queries SIEM, EDR, identity, cloud and data lake "in their native formats, without schema normalization" (search snippet). — [AWS Marketplace listing](https://aws.amazon.com/marketplace/pp/prodview-yt3zgiljxllda)
- Deployment and models: runs against the LLM service the customer chooses and hosts, including models inside an air-gapped boundary; self-hosted, no dependency on an outside cloud or shared control plane (vendor, search snippet). — [AWS Marketplace listing](https://aws.amazon.com/marketplace/pp/prodview-yt3zgiljxllda); [Carahsoft page](https://www.carahsoft.com/crogl)
- Repeatability (vendor): every investigation follows an inspectable, repeatable path (search snippet). — [Carahsoft page](https://www.carahsoft.com/crogl)
- Learning: the engine "continuously learns an organization's security processes and data" (search snippet). — [SiliconANGLE](https://siliconangle.com/2025/03/06/crogl-raises-25m-launches-knowledge-engine-scale-enterprise-security/)
- Vendor claim: a public energy utility cut analyst time per alert by 75% and tripled investigation throughput (unverified, search snippet). — [Carahsoft page](https://www.carahsoft.com/crogl)
- Funding and pricing: $25M Series A (March 2025); a free enterprise-grade tier entered private preview on 11 May (2026), GA "coming soon" (search snippet). — [SiliconANGLE](https://siliconangle.com/2025/03/06/crogl-raises-25m-launches-knowledge-engine-scale-enterprise-security/); [Enterprise AI World](https://www.enterpriseaiworld.com/Articles/News/News/Crogl-Announces-Free-Enterprise-Grade-AI-SOC-Platform-that-Investigates-Threats-in-Minutes-174867.aspx)

### Inferences
- Crogl is the closest commercial analogue to an open-source, self-hosted, bring-your-own-model harness; its free tier is direct competition for that niche.
- A knowledge graph of "which tool holds which field, in which query language" is a practical alternative to forcing all logs into one schema.

### Gaps
- No independent evaluation or technical paper found. Approval model, feedback mechanics, credential handling, prompt injection: not found. Not in the SACR text I could read.

---

## 15. Untrusted content (prompt injection) and credential protection across the market

### Takeaway
No vendor in this set publishes a specific prompt-injection defence or a description of how the agent's integration credentials are isolated from the model. The independent evidence that exists (an exploited agentic SOC and one academic paper) says tool and permission design matters far more than prompt wording.

### Cited Findings
- Real exploit (not one of the profiled startups): PromptArmor showed Elastic's agentic SOC could be hijacked by a malicious email in a phishing tipline. The injected text told the agent to fetch "more alerts" from an attacker URL and process them with a workflow and subagent; the agent built and ran the workflow, the subagent (system prompt "Action the below") obeyed the attacker's server, minted new API keys and sent them and the workspace URL out. No approval was requested because the agent itself decides when to add a `waitForApproval` step and the injection discouraged it. Disclosed 23 Aug 2026; reported as unaddressed at publication. — [PromptArmor](https://www.promptarmor.com/resources/elastic-agentic-soc-vulnerable-to-credential-theft)
- PromptArmor's mitigations: disable auto-enabled built-in tools and choose tools manually; disable write-capable tools (query execution, workflow execution); restrict egress to untrusted addresses; use a newer model. — [PromptArmor](https://www.promptarmor.com/resources/elastic-agentic-soc-vulnerable-to-credential-theft)
- Academic: "Poisoning the Watchtower" (arXiv 2605.24421, 23 May 2026) tested injections placed in attacker-controllable log fields (user agent, URI, payload, DNS query) against gpt-4o-mini. With naive prompting, persona-hijack injections suppressed 68% of malicious classifications and fake-closing-tag injections succeeded in 96% of summarisation cases. Average injection success: naive 26.6%, field-tagging 17.3%, keyword sanitising 13.2%, constrained output 11.8%. The authors say tags alone are insufficient and attack surface remains under all four defences. Limits: one small model, synthetic logs, no tool-using agents. — [alphaXiv](https://www.alphaxiv.org/abs/2605.24421.md)
- The paper's recommendations: treat raw log content as adversarial; require the model to cite specific supporting fields for any benign verdict; do not allow a recommendation of inaction unless evidence is explicit and machine-checkable; watch for softened or omitted findings, not only flipped labels; keep LLM output advisory for high-severity detections. — [alphaXiv](https://www.alphaxiv.org/abs/2605.24421.md)
- Vendor research (NeuralTrust, sells AI security): in one test, agents with shell tools executed remote code from cloud logs on 6 of 8 models; Azure Prompt Shield flagged 1 of 32 log-embedded payloads; conclusion that tool and permission design matters more than prompt wording (search snippet, unverified). — [NeuralTrust](https://neuraltrust.ai/blog/ai-soc-prompt-injection)
- Panther guidance: isolate prompt handling from tool execution and require explicit allowlists for every action (search snippet). — [Panther](https://panther.com/blog/agentic-ai-security-platforms-guide)
- Among profiled vendors, the only concrete statements: Dropzone defaults to read-only; Tines restricts agents to linked tools with lockable parameters and says to enforce allowlists at execution time. — [Dropzone security page](https://dropzone.ai/security-privacy-trust); [Tines blog](https://www.tines.com/blog/how-to-build-ai-agents-your-security-team-will-approve/)

### Inferences
- The Elastic chain names the exact anti-patterns to design out: (1) the agent can create and run new workflows, (2) the agent decides whether approval is needed, (3) the agent can fetch arbitrary URLs, (4) the agent can mint credentials, (5) a subagent treats fetched content as instructions.
- Benign verdicts are the dangerous direction: an injection's most valuable outcome is "close as false positive". Requiring machine-checkable evidence for closure, and sampling closed alerts for human review, addresses that.

### Gaps
- No profiled startup's prompt-injection architecture or credential-vault design was found in public material. No public red-team of Dropzone, Prophet, 7AI, Torq, Exaforce or the others was found.

---

## 16. Market signals, consolidation and independent assessment

### Takeaway
Capital is concentrated (Torq, 7AI, Vega, Exaforce) while the one confirmed exit in this set, Radiant, was an asset sale to a data-platform vendor. The independent view is that most products can assemble evidence and reach a verdict, but few can prove that a response action actually worked or undo it.

### Cited Findings
- SACR's dividing line: outcome verification. "Far fewer can re-query the source system, prove that the intended state changed, confirm persistence." Rollback, approval chains and independent production evidence are under-evidenced across much of the market. — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- SACR's common patterns: the case as the durable operating unit; separation of AI reasoning from fixed workflow steps; a named context layer per vendor (Torq memory store, 7AI Enterprise Insights, Exaforce knowledge graph, Simbian Context Lake); graduated autonomy (recommend-only, approval-required, supervised execution); federated querying of source systems. — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- SACR's buyer advice: "The authority portfolio should guide vendor selection": define which actions software may recommend, prepare, execute or verify before comparing products. — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- SACR placement: Innovators include Torq, 7AI, Exaforce, Prophet (plus BlinkOps, Swimlane); Pioneers include Simbian, Dropzone, Intezer, Qevlar, Radiant (plus Mate Security, AIStrike). — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- Autonomy designs seen elsewhere in SACR: AIStrike's "timer-based autonomy" (schedule the action, notify the analyst, proceed if nobody intervenes); D3 Morpheus's four modes ("Deterministic, AI-Assisted, AI-Led, and Autonomous") set per workflow and tenant. — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- Consolidation: Cribl bought CardinalOps (July 2026) and Radiant's AI SOC assets (August 2026). — [Cribl press release](https://cribl.io/news/cribl-advances-ai-powered-security-operations-with-new-ai-soc-acquisition/)
- Pricing units seen: per investigation (Prophet; Dropzone's per-"AI analyst" bundle of 4,000 investigations), per endpoint (Intezer), free tier (Crogl preview). Prophet's own post frames the options as per-alert, per-endpoint, per-data and flat. — [Prophet pricing-models post](https://www.prophetsecurity.ai/blog/ai-soc-pricing-models); [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- Many "best AI SOC" rankings found are written by competitors (Intezer, D3 Security, UnderDefense) or comparison/affiliate sites and were not used as evidence. — [Intezer comparison page](https://intezer.com/guides/soc-as-a-service/dropzone-ai); [UnderDefense](https://underdefense.com/blog/ai-soc-pricing/)

### Inferences
- Platform incumbents (CrowdStrike, Palo Alto, SentinelOne, Elastic) and data-pipeline vendors (Cribl) are absorbing triage as a feature; startups are responding by moving into hunting, detection engineering and managed services.

### Gaps
- No complete list of 2026 AI SOC acquisitions was found; other deals may exist. Gartner and Forrester primary texts not read. No head-to-head hands-on test of these products was found.

---

## 17. Cross-cutting: common patterns, real differences, and what none of them cover

### Takeaway
The products converge on one skeleton (route the alert, plan or run a checklist, gather evidence read-only through tool APIs, write an evidence-linked verdict, gate write actions) and differ mainly in how much they trust the LLM. None is built for a small engineering team's own code-and-cloud estate, and none publishes how it resists poisoned input or proves a fix worked.

### Cited Findings
- Common: read-only by default with opt-in write actions (Dropzone), staged autonomy from read-only towards containment (Simbian, Qevlar, Conifers, Intezer). — [Dropzone security page](https://dropzone.ai/security-privacy-trust); [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai); [SecurityBrief on Conifers](https://securitybrief.co.uk/story/conifers-launches-ai-platform-to-unify-soc-workflow)
- Common: every finding linked to the raw query or evidence behind it (Dropzone, Radiant, Qevlar, Conifers). — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- Common: a per-customer context store of environment facts and feedback, kept separate from raw logs. — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai)
- Difference, LLM trust spectrum: dynamic planning (Dropzone, Prophet, Radiant) versus deterministic-first with LLM at decision points (Intezer) versus deterministic graph engine with narrow LLM tasks (Qevlar) versus pre-LLM semantic and statistical models (Exaforce) versus LLM planner over fixed workflows (Torq). — [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai); [Intezer blog](https://intezer.com/blog/building-effective-ai-for-the-soc-how-intezer-forensic-ai-soc-follows-anthropics-best-practices); [Prophet](https://www.prophetsecurity.ai/blog/prophet-security-raises-30-million-series-a-led-by-accel)
- Difference, how procedure is acquired: pre-trained analyst (Dropzone), learned from watching analysts in the browser (Legion), built by the customer as workflows (Tines, Torq). — [SecurityWeek on Legion](https://www.securityweek.com/legion-emerges-from-stealth-with-38-million-in-funding/); [Tines blog](https://www.tines.com/blog/how-to-build-ai-agents-your-security-team-will-approve/)
- Difference, deployment: single-tenant SaaS (Dropzone), customer-owned log bucket (Radiant), SaaS/BYO-cloud/self-hosted (Qevlar), self-hosted air-gapped with customer-hosted model (Crogl). — [Dropzone security page](https://dropzone.ai/security-privacy-trust); [SACR](https://softwareanalyst.substack.com/p/ai-soc-technoscope-series-the-ai); [AWS Marketplace, Crogl](https://aws.amazon.com/marketplace/pp/prodview-yt3zgiljxllda)
- Evidence that harness beats model: Simbian reports frontier models in a plain ReAct loop fail its defence benchmark. — [MSSP Alert](https://www.msspalert.com/news/new-simbian-benchmark-shows-cyber-defense-limits-of-ai-models)

### Inferences
Ideas worth borrowing for an open-source defensive harness (my synthesis from the findings above):
- Deterministic-first pipeline: entity resolution, de-duplication, enrichment and baseline checks in plain code; call the agent only when that path cannot reach a confident verdict (Intezer, Exaforce, Qevlar).
- Planner chooses, workflow executes: every write action is a pre-built, parameter-locked, tested procedure; the model never composes a destructive call freehand and can never create new workflows or tools at run time (Torq, Tines; the Elastic exploit is the counter-example).
- Approval decided by policy outside the model: gate by action class and asset criticality, record approver identity and time; consider a timer-based "proceed unless stopped" tier for low-impact actions (Tines, Intezer, AIStrike).
- Three separate config surfaces: scope of work, authorisation, business context (Dropzone).
- Memory as reviewable facts, not transcripts: store environment facts and feedback; regression-test any memory change against past investigations before it takes effect (Simbian, Qevlar).
- Cache the investigation plan per alert type so repeats behave identically and a human can review the plan once (Radiant).
- Investigation as a typed evidence graph with raw queries attached, so a verdict can be re-run and diffed (Qevlar, Dropzone).
- Asymmetric burden of proof: closing as benign needs cited, machine-checkable evidence; escalation needs less ("Poisoning the Watchtower").
- Detection changes ship with backtests, rate limits and a revert path (Prophet).
- Public eval built from open attack datasets, scored as recall per ATT&CK tactic plus cost per run (Simbian's method).

What none of the profiled products appears to cover, and a small engineering team would still need:
- Source code and CI/CD as first-class signals. Every product starts from alerts emitted by SIEM, EDR, identity, cloud and email tools. I found no profiled vendor that watches repositories, pull requests, dependency changes or pipeline configuration, or that proposes a fix as a code change. (Absence in the sources read, not proof of absence.)
- Operation without an existing security stack. These products assume the customer already has detections firing; a small team often has raw cloud audit logs and no SIEM. Vega and Anvilogic address detection but are priced and built for enterprises.
- Outcome verification and rollback, which SACR says most of the market lacks.
- A published threat model for the agent itself: prompt-injection handling, egress control and credential isolation are undocumented across the set.
- Open, reproducible accuracy numbers. All accuracy figures found (98%, 99.8%, 90% auto-resolution) are vendor claims with no methodology.
- Small-team economics and openness: entry prices found are $36K to $50K per year, and nothing in this set is open source; the nearest is Crogl's free tier in private preview.

### Gaps
- Whether any profiled vendor has since added code-repository or CI/CD coverage was not specifically searched; treat that point as a hypothesis for the report writer to phrase carefully.
- Practitioner sentiment (Reddit, peer reviews beyond one PeerSpot quote) was not obtained.
- Legion, Conifers, Crogl and Tines were not in the portion of the SACR report I could read (about 20K characters of the page fell outside the two fetched windows and may contain them).
