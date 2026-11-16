# Agentic security products of established cybersecurity and platform vendors (state as of November 2026)

Scope note: product-design study for someone building an open-source, always-on defensive agent harness. Research run on 2026-11-12. Anything labelled "(vendor claim)" comes from the vendor's own blog, docs or press release and was not independently verified. Anything labelled "(2025, may be superseded)" is from a 2025 source that I could not re-confirm against a 2026 source. Several vendor pages blocked fetching (Palo Alto community blogs returned 403, SentinelOne's own site returned 429), so for those I rely on search snippets or secondary coverage and say so.

Per-company sections each answer the same key questions: what the agents do, triggers, architecture, false-positive control and reasoning display, autonomy model, custom agent building, pricing unit, published numbers, criticism. "Not found" means I looked and did not find it in the sources I reached.

---

## 1. Palo Alto Networks (Cortex AgentiX, XSIAM, Prisma AIRS)

### Takeaway
AgentiX is a re-skin of the XSOAR automation estate as a tool layer for LLM agents: existing scripts, playbooks and integrations are wrapped as strictly typed "Actions", and a planning loop sits on top with RBAC inheritance and human approval gates for high-impact steps. Prisma AIRS is a separate product that secures other people's agents (MCP relay, artifact scanning, red teaming), not a defensive investigation agent.

### Cited Findings
- **What it is / lineage.** AgentiX was announced October 2025 as "the next generation of Cortex XSOAR"; first shipped inside Cortex Cloud and XSIAM, with XDR and a standalone platform slated for early 2026 (2025 announcement; standalone GA not re-confirmed). — [Palo Alto press release](https://www.paloaltonetworks.com/company/press/2025/palo-alto-networks-unveils-cortex-agentix-to-build--deploy-and-govern-the-agentic-workforce-of-the-future); [Techzine](https://www.techzine.eu/blogs/security/135814/palo-alto-cortex-agentix-gives-soar-much-needed-ai-update)
- **Named agents at launch:** Threat Intelligence, Email Investigation, Endpoint Investigation, Network Security agents. — [Techzine](https://www.techzine.eu/blogs/security/135814/palo-alto-cortex-agentix-gives-soar-much-needed-ai-update). A later Palo Alto community post describes a Case Investigation Agent and "specialized agents, such as Threat Intel, Network Security, and Case Investigation, instead of one monolithic model", running a "Plan, Think, Execute" loop (search-snippet only; page returned 403 to me). — [Palo Alto LIVEcommunity: Architecting Autonomous SecOps](https://live.paloaltonetworks.com/t5/community-blogs/architecting-autonomous-secops-cortex-agentix/ba-p/1255740); [LIVEcommunity: Case Investigation Agent deep dive](https://live.paloaltonetworks.com/t5/community-blogs/beyond-playbooks-a-deep-dive-into-the-cortex-agentix-case/ba-p/1260472)
- **Tool design (engineering detail worth borrowing).** Raw integrations are not exposed to the model. Each tool is wrapped as an Action with a strict input/output schema; a multi-step filtering and ranking flow limits the agent to the actions relevant to the request and case context; the post calls this "similar in spirit to MCP / tool-calling". Deterministic automation stays as the execution layer ("playbooks are the hands, agents are the brain"). The post names a "CodeAct" loop without implementation detail. — [Palo Alto blog: Cortex AgentiX, a behind-the-scenes perspective](https://www.paloaltonetworks.com/blog/?p=350944)
- **Error handling.** Tool results including errors are treated as new evidence; the agent can retry with corrected parameters, switch action, or ask for missing input; malformed output is checked against the action contract. — [Palo Alto blog](https://www.paloaltonetworks.com/blog/?p=350944)
- **Playbook vs agent split.** Vendor guidance: playbooks for high-volume predictable work (e.g. phishing triage); agents for ambiguous investigations. — [Palo Alto blog](https://www.paloaltonetworks.com/blog/?p=350944)
- **Autonomy and approvals.** Customers choose between analyst-in-the-loop confirmation and fully automatic end-to-end execution of the dynamic plan; high-risk steps are gated by human approval; agents are scoped to specific allowed actions and operate within the invoking user's roles and permissions; all activity logged. — [Palo Alto blog](https://www.paloaltonetworks.com/blog/?p=350944). Examples of gated actions in community posts: host isolation, firewall rule deletion, user disabling (snippet only). — [LIVEcommunity](https://live.paloaltonetworks.com/t5/community-blogs/architecting-autonomous-secops-cortex-agentix/ba-p/1255740)
- **MCP.** "Native MCP support" plus a native MCP server so customers can bring Cortex data into their own LLMs; 1,000+ prebuilt integrations (vendor claim). — [Palo Alto press release](https://www.paloaltonetworks.com/company/press/2025/palo-alto-networks-unveils-cortex-agentix-to-build--deploy-and-govern-the-agentic-workforce-of-the-future)
- **Custom agents.** No-code, GenAI-assisted builder. Vendor's authoring advice: one outcome with tight scope, list the concrete actions, write instructions covering priorities, things to avoid and what good output looks like. — [Palo Alto blog](https://www.paloaltonetworks.com/blog/?p=350944)
- **Numbers (vendor claims).** Trained on "1.2 billion real-world playbook executions"; Cloud Detection and Response agent in Cortex Cloud 2.0 reportedly uses 50% less processing. — [Techzine](https://www.techzine.eu/blogs/security/135814/palo-alto-cortex-agentix-gives-soar-much-needed-ai-update)
- **2026 status.** July 2026 release notes mention Cortex XSIAM 3.6 and Cortex AgentiX 1.4, and FedRAMP Moderate and High authorization for AgentiX (vendor blog, snippet only). — [Palo Alto: What's New in Cortex](https://www.paloaltonetworks.com/blog/?p=363382). Futurum says Palo Alto "rebuilt Cortex around agents in February [2026]". — [Futurum](https://futurumgroup.com/insights/zscaler-launches-agentic-soc-betting-on-telemetry-over-model-horsepower/)
- **Prisma AIRS (securing agents, not a defender agent).** Prisma AIRS 3.0 is positioned as discovery, risk assessment and runtime protection for AI apps and agents; Agent Artifact Scanning analyses agent code, MCP servers and skills for unsafe permissions and indirect-injection paths; an MCP Relay and Managed MCP Server act as checkpoints between agents and tools (redact secrets, validate permissions); AI Red Teaming included (vendor claims). — [Palo Alto: Prisma AIRS 3.0](https://www.paloaltonetworks.com/blog/?p=354545); [Prisma AIRS MCP Server](https://www.paloaltonetworks.com/blog/2025/06/securing-ai-agent-innovation-prisma-airs-mcp-server/)
- **Criticism / caveats.** Techzine notes that inside existing Cortex environments AgentiX is limited to Palo Alto products, with the standalone version being the one that connects to other platforms, and calls other Cortex Cloud 2.0 changes "mainly cosmetic". — [Techzine](https://www.techzine.eu/blogs/security/135814/palo-alto-cortex-agentix-gives-soar-much-needed-ai-update)

### Inferences
- The most reusable idea is the Action contract: never hand the model raw API clients; wrap each capability in a typed, schema-validated action, and pre-filter the action list per case so the model sees a short relevant menu.
- "Agent inherits the invoking user's RBAC" answers the on-demand case but not the always-on case; for scheduled or alert-triggered runs there must be a service identity, which the sources I reached do not describe.

### Gaps
- Pricing unit for AgentiX: not found (no public figures; G2 edition comparison not retrievable).
- Memory / knowledge-graph design, confidence scoring, rollback of actions, evaluation method: not found in reachable sources.
- Independent 2026 reviews or incident reports involving AgentiX: not found.
- Both LIVEcommunity deep-dive posts returned 403; their details here are from search snippets only.

---

## 2. CrowdStrike (Charlotte AI, AgentWorks, Charlotte Agentic SOAR)

### Takeaway
CrowdStrike's design is "triage agent whose accuracy is benchmarked against its own MDR team's decisions" plus a no-code agent builder (AgentWorks) and a workflow layer (Agentic SOAR) where each step is individually marked automated or approval-required. By Fal.Con 2026 it added an orchestrator that summons specialist agents in parallel and a two-tier learning loop (global from Falcon Complete, local per customer), though the orchestrator was still pre-beta.

### Cited Findings
- **Detection Triage (the original agent).** Charlotte AI Detection Triage went GA in 2025; claimed ">98% accuracy" and ">40 hours/week saved". Footnotes define accuracy as share of Charlotte triage decisions matching Falcon Complete MDR expert decisions, and the 40 hours as average alerts triaged x an estimated 5 minutes per alert (vendor claims; 2025). — [CrowdStrike IR release](https://ir.crowdstrike.com/node/14156/pdf); [CrowdStrike blog](https://crowdstrike.com/en-us/blog/agentic-ai-innovation-in-cybersecurity-charlotte-ai-detection-triage)
- **Bounded autonomy.** Triage output (verdict + confidence + summary) feeds Falcon Fusion workflows; CTO described the flow as: Charlotte says true positive with high confidence, opens a ticket, routes it, takes an automated action like containing the system, with customers deciding "where, when and how you trust the system". No numeric threshold published. — [VentureBeat](https://venturebeat.com/security/crowdstrikes-ai-slashes-soc-workloads-over-40-hours-a-week/)
- **Default posture.** "Charlotte AI does not take automated response actions by default"; teams set an autonomy level per workflow from human approval to fully autonomous. — [CrowdStrike Agentic SOAR page](https://www.crowdstrike.com/en-us/platform/charlotte-ai/agentic-soar/)
- **Agentic SOAR (announced Nov 5, 2025).** "Orchestration layer of the Falcon Agentic Security Platform"; unites native, custom and third-party agents; natural-language and drag-and-drop building of both structured playbooks and adaptive agent workflows; "mission-ready agents" trained on Falcon Complete and IR engagements (individual agents not named in the release). — [CrowdStrike press release](https://www.crowdstrike.com/en-us/press-releases/crowdstrike-unveils-charlotte-agentic-soar/)
- **Fal.Con 2026 (Sept 2, 2026; updated Sept 18).** — [CrowdStrike blog: Next Evolution of the Agentic SOC](https://crowdstrike.com/en-us/blog/crowdstrike-delivers-next-evolution-of-agentic-soc)
  - Orchestrator agent that summons specialist agents (built and used by Falcon Complete) working in parallel across domains and sharing context to reach one verdict: **pre-beta**.
  - Agentic Recon (open/deep/dark web intelligence agents answering natural-language questions): public preview.
  - Learning loops: global (millions of detections and Falcon Complete incidents) and local (each customer's decisions, corrections and resolutions feed a per-organisation context layer shared by all that customer's agents).
  - Unified workspace (AgentWorks + SOAR + Falcon Foundry): public preview; teams define triggers, data, conditions, agents, actions and choose which steps are automated vs need approval.
  - Bring your own model (OpenAI, Anthropic licences; model per job): GA.
  - CrowdStrike-managed MCP server so third-party agents can call Falcon tools, and AgentWorks agents can reach external tools: GA. Open-source MCP server for Hybrid Analysis.
  - Certified data pipelines with in-pipeline detection: pre-beta.
- **AgentWorks builder.** No-code, natural language: define mission, pick model, specify authorised actions (first-party tools or third-party connectors), define input/output structure. Runs on AWS Bedrock; supports GPT, Claude, NVIDIA Nemotron. Governance: RBAC, approval gates, audit logs, **credit caps**, version controls, decisions traceable to source data. MCP for third-party tools; A2A not mentioned. — [CrowdStrike AgentWorks page](https://www.crowdstrike.com/en-us/platform/charlotte-ai/charlotte-ai-agentworks/)
- **Pricing unit.** Charlotte AI is metered in credits (page offers "50 free Charlotte AI credits"); no per-credit price published on the pages I reached. — [CrowdStrike AgentWorks page](https://www.crowdstrike.com/en-us/platform/charlotte-ai/charlotte-ai-agentworks/)
- **Agent identity.** Fal.Con 2026 also introduced an "Agentic Identity Provider" registering agents in a single directory (search snippet). — [CrowdStrike Agentic SOAR page](https://www.crowdstrike.com/en-us/platform/charlotte-ai/agentic-soar/)

### Inferences
- The accuracy metric is "agreement with our own human MDR analysts", a practical evaluation design a small team can copy at smaller scale: keep a labelled set of past dispositions and score the agent's agreement, but note it measures agreement, not ground truth.
- The per-customer "local context layer" fed by analyst corrections is the same idea as Datadog's Bits.md and Microsoft's feedback memory: persistent, human-editable organisational memory is converging as a standard component.
- As of Sept 2026 the genuinely multi-agent piece (orchestrator + specialists) was not yet in customers' hands; shipped autonomy is single-agent triage plus workflow automation.

### Gaps
- Per-credit pricing and credits per investigation: not found.
- Details of audit/rollback for response actions: not found beyond "audit logs".
- "Enterprise Graph" architecture details: not confirmed in the pages I reached.
- Public incidents or practitioner criticism specific to Charlotte AI: not found.

---

## 3. Microsoft (Security Copilot agents, Sentinel data lake / graph / MCP)

### Takeaway
Microsoft ships many narrow, single-purpose agents embedded in each product (phishing triage, conditional access optimisation, and so on), each with an explicit trigger, an explicit identity (Entra Agent ID) and a YAML manifest, all drawing on a metered compute pool (SCUs). The Sentinel data lake, graph and managed MCP server are the shared reasoning substrate. Independent reads describe it as assistive with autonomous features rather than an autonomous SOC.

### Cited Findings
- **Agent anatomy (docs).** Custom agents combine Tools (skills), Triggers, Orchestrators, Instructions and Feedback ("store response in memory to guide subsequent runs"). — [Microsoft Learn: agent development overview](https://learn.microsoft.com/en-us/copilot/security/developer/custom-agent-overview)
- **Triggers.** "You can set the agent to run automatically at specific intervals or choose to run it manually when needed"; agents "respond to user requests and system events". — [Microsoft Learn: agents overview](https://learn.microsoft.com/en-us/copilot/security/agents-overview)
- **Identity.** At setup an admin chooses either a dedicated agent identity via Microsoft Entra Agent ID (currently only for Microsoft-built agents) with permissions granted explicitly, or "connect with an existing user account", in which case the agent inherits that user's access while active. — [Microsoft Learn: agents overview](https://learn.microsoft.com/en-us/copilot/security/agents-overview)
- **Building custom agents.** Three standalone paths (NL2Agent natural-language builder, agent builder UI, upload YAML) plus building from an MCP-compatible IDE with MCP tools; "the experience converges in a YAML manifest file". Build, test, publish lifecycle; Copilot contributor can publish at user scope, Copilot owner at workspace scope; partners publish to Security Store. — [Microsoft Learn: agent development overview](https://learn.microsoft.com/en-us/copilot/security/developer/custom-agent-overview)
- **Named agents and status (as characterised by D3 Security, a competitor/partner, as of July 2026).** Phishing Triage Agent (GA; user-reported phishing in Defender for Office 365 P2; natural-language verdicts; learns from analyst feedback); Security Alert Triage Agent (preview from April 2026; identity and cloud alerts such as password spray, BEC inbox rules, container alerts); Security Analyst Agent (preview since March 26, 2026; multi-step investigation across Defender and Sentinel with a reasoning trace); Purview DLP / Insider Risk triage agents (preview); Security Store partner agents (launch partners Accenture, Darktrace, IBM, ServiceNow, Simbian, Zscaler). — [D3 Security](https://d3security.com/blog/agentic-soc-for-microsoft-sentinel/). Microsoft docs also name Conditional Access optimisation and threat intelligence briefing as agent tasks, and list agent families under Entra, Defender, Intune, Purview and Sentinel. — [Microsoft Learn: agents overview](https://learn.microsoft.com/en-us/copilot/security/agents-overview); [Microsoft Learn: discover agents](https://learn.microsoft.com/en-us/copilot/security/discover-agents)
- **Sentinel platform (Sept 30, 2025; may be superseded).** Sentinel data lake GA; Sentinel graph and Sentinel MCP server public preview. Graph models users, devices, cloud resources, data flows and attacker actions as nodes and edges over the same lake. MCP server is a fully managed service; agents can be built in the Copilot portal or VS Code with GitHub Copilot. — [The Hacker News](https://thehackernews.com/2025/09/microsoft-expands-sentinel-into-agentic.html); [Petri](https://petri.com/microsoft-sentinel-security-copilot-agentic-capabilities/); [SiliconANGLE](https://siliconangle.com/2025/09/30/microsoft-expands-sentinel-copilot-secure-ai-driven-enterprises/)
- **Pricing unit.** Security Compute Units: $4 per provisioned SCU per hour (1 SCU minimum), $6 per overage SCU. Microsoft 365 E5 (and E7) customers get 400 SCUs per month per 1,000 licences, capped at 10,000 SCUs. — [Microsoft pricing page](https://www.microsoft.com/en-us/security/pricing/microsoft-security-copilot/). Tenant rollout April 20 to June 30, 2026. — [Message center MC1261596 mirror](https://entradiff.merill.net/message-center/MC1261596/)
- **Numbers (vendor claim, relayed by D3).** Phishing Triage Agent "finds 6.5x more malicious alerts than analysts alone". — [D3 Security](https://d3security.com/blog/agentic-soc-for-microsoft-sentinel/)
- **Criticism / limits.**
  - D3 (a vendor with an interest): Copilot is "an assistant with autonomous features, not an autonomous SOC"; GA triage covers a narrow set of alert types; investigations still need an analyst to finish; reasoning largely stops at Microsoft telemetry; preview features have historically matured slowly; Security Analyst Agent not production-ready. — [D3 Security](https://d3security.com/blog/agentic-soc-for-microsoft-sentinel/)
  - Practitioner licensing commentary: the included pool is about 0.4 SCU per user per month and one heavy analyst could burn it in days; unused SCUs do not roll over; partner-built agents carry SCU costs; Sentinel data lake compute and storage are excluded from the entitlement. — [Caleb McDowell](https://calebamcdowell.substack.com/p/security-copilot-in-microsoft-365); [TrustedTech](https://www.trustedtechteam.com/blogs/microsoft-365/security-copilot-release); [Netrix](https://www.netrixglobal.com/blog/microsoft-security-copilot-is-now-included-with-microsoft-365-e5)

### Inferences
- Microsoft's agent manifest (instructions + tools + trigger + identity + feedback memory, all in one YAML) is the cleanest public template for a declarative agent definition in an open-source harness.
- The explicit choice between "own identity with scoped grants" and "borrow a human's credentials" is a design decision every always-on harness must make; Microsoft treats the dedicated identity as the preferred path but had not opened it to custom agents as of the doc date (March to June 2026).
- Narrow agents with a fixed alert class each (phishing first) is how Microsoft controls false positives: scope restriction rather than a general investigator.

### Gaps
- Current (Nov 2026, post-Ignite 2026) GA status of Sentinel graph, MCP server, Security Analyst Agent: not confirmed; Ignite 2026 announcements were not found in my searches.
- Approval gates and rollback mechanics for agent actions: not found in the docs pages I reached.
- SCU consumption per agent run: not found.
- Public incidents involving Security Copilot agents: not found.

---

## 4. Google Cloud (SecOps agents, Mandiant / Google Threat Intelligence, Sec-Gemini)

### Takeaway
Google's Triage and Investigation agent is the best-documented alert-triggered investigator in this group: it fires automatically a configurable few minutes after an alert, runs a three-stage loop (assess, parallel enrich, adaptive deepen), and outputs a disposition, a confidence level, a summary and next steps with a visible timeline. It does not take response actions itself.

### Cited Findings
- **Triage and Investigation agent (TIN): triggers.** Automatic by default for opted-in tenants; default delay five minutes after alert generation, adjustable up to 20 minutes; also manual ("Run Investigation") from an alert or case. — [Google SecOps docs](https://docs.cloud.google.com/chronicle/docs/secops/triage-agent)
- **Eligibility and scoping.** Auto-investigates alerts whose events have supported log types (many vendors including CrowdStrike, Microsoft, Okta, SentinelOne); custom criteria can narrow by UDM fields such as rule name, log type or user, combined with AND/OR. Only processes data ingested through SecOps SIEM. — [Google SecOps docs](https://docs.cloud.google.com/chronicle/docs/secops/triage-agent)
- **Loop.** (1) Initial assessment; clearly benign low-risk alerts end here. (2) Parallel contextual enrichment: Google Threat Intelligence / VirusTotal enrichment, Entity Context Graph analysis (prevalence and relationships), network context searches, case metadata, process tree construction. (3) Adaptive investigation: evaluates gaps and iteratively runs deeper searches. Typical run about 60 seconds, max 20 minutes. — [Google SecOps docs](https://docs.cloud.google.com/chronicle/docs/secops/triage-agent)
- **Outputs.** Disposition (true or false positive), confidence level, summary explanation, suggested next steps (remediation guidance "possibly added in future"). Investigation timeline shows each stage and the supporting data. Thumbs up/down feedback. — [Google SecOps docs](https://docs.cloud.google.com/chronicle/docs/secops/triage-agent)
- **Operational limits.** "No investigation queue": alerts beyond the limit are not automatically analysed. Each rerun is a separate entry. Dashboards track investigation volume, performance, feedback and **token consumption**. Audit via Cloud audit logs (`TriggerInvestigation`, `GetInvestigation`). Not FedRAMP compliant. — [Google SecOps docs](https://docs.cloud.google.com/chronicle/docs/secops/triage-agent)
- **Timeline.** Public preview Nov 12, 2025, GA planned for 2026. — [Google Cloud Security community](https://security.googlecloudcommunity.com/news-announcements-9/be-one-step-ahead-with-the-google-secops-alert-triage-and-investigation-agent-now-in-public-preview-6244)
- **Next '26 (April 2026).** Threat Hunting agent (preview; hunts novel patterns, produces findings reports; user-initiated in the demo); Detection Engineering agent (preview; identifies coverage gaps and creates detections); Third-Party Context agent (coming to preview). Remote MCP server support for SecOps is GA ("customers can create their own custom agents"); MCP client inside SecOps chat in preview. Dark web intelligence in Google Threat Intelligence in preview. — [Google Cloud blog: Next '26 security](https://cloud.google.com/blog/products/identity-security/next26-redefining-security-for-the-ai-era-with-google-cloud-and-wiz)
- **Agent governance platform pieces.** Agent Identity (unique identities, scoped human delegation); Agent Gateway (policy on agent-to-agent and agent-to-tool traffic; understands MCP and A2A); Model Armor (prompt injection, tool poisoning, data leakage). — [Google Cloud blog](https://cloud.google.com/blog/products/identity-security/next26-redefining-security-for-the-ai-era-with-google-cloud-and-wiz)
- **Wiz (now part of Google Cloud).** Wiz Security Agents and Wiz Workflows; Wiz Skills give coding agents and AI IDEs code-to-cloud context and validated findings for remediation in the IDE or at pull-request level. — [Google Cloud blog](https://cloud.google.com/blog/products/identity-security/next26-redefining-security-for-the-ai-era-with-google-cloud-and-wiz)
- **Numbers (vendor claims).** TIN processed over 5 million alerts in the last year, cutting a typical 30-minute manual analysis to 60 seconds; dark web intelligence "98% accuracy" in internal tests. — [Google Cloud blog](https://cloud.google.com/blog/products/identity-security/next26-redefining-security-for-the-ai-era-with-google-cloud-and-wiz)
- **Framing.** Google Cloud's security leadership describes the model as "AI-led defense overseen by humans". — [Pulse summary of CRN coverage](https://www.pulse.bot/ai/news/google-launches-ailed-cyberdefense-agents-at-cloud-next-promising-minutescale-threat-detection-88dba594-9cab-4ab7-867f-62542d4baa64/)

### Inferences
- The deliberate delay before auto-investigation (5 to 20 minutes) is a notable design choice: it lets related events and enrichment arrive before the agent reasons, trading latency for context.
- "No queue; overflow alerts are simply not investigated" is an honest capacity design that an open-source harness should improve on (or at least surface explicitly as "not investigated" rather than silently skipping).
- Exposing token consumption per investigation as a first-class dashboard is a cost-control pattern worth copying.

### Gaps
- Sec-Gemini: no 2026 information found on it being productised into these agents.
- No named Mandiant agent found; a Mandiant malware-analysis agent was not confirmed in the Next '26 post.
- TIN GA date, daily investigation quota and pricing: not found.
- "Agentic automation" for response actions (RSAC '26 post) was referenced but not fetched; approval mechanics not found.
- Independent criticism or incidents: not found.

---

## 5. SentinelOne (Purple AI)

### Takeaway
Purple AI moved from chat assistant (2023 to 2024) to Auto-Triage and auto-investigation (Athena, 2025) to "zero-click" Agentic Investigation opened to all customers in June 2026, triggered when a threat crosses a preset threshold, on a multi-model stack, priced by consumption credits.

### Cited Findings
- **Athena release (April 2025, RSAC 2025; may be superseded).** Auto-Triage GA, using "AI Similarity Analysis" and shared community intelligence to judge whether an alert is common or novel; announced auto-investigations, hyperautomation workflows, detection rule creation and auto-response; during auto-investigation agents run steps and propose a workflow to automate similar future incidents; works over third-party SIEMs/data sources. — [SentinelOne blog](https://www.sentinelone.com/blog/the-purple-ai-athena-release/) (search snippet; page returned 429); [BusinessWire](https://www.businesswire.com/news/home/20250429490914/en/SentinelOne-Brings-Deep-Security-Reasoning-Agentic-Detection-and-Response-and-Hyperautomation-Workflows-to-Any-SIEM-or-Data-Source-with-Purple-AI-Athena-Release); [SecurityWeek](https://www.securityweek.com/sentinelones-purple-ai-athena-brings-autonomous-decision-making-to-the-soc/amp/)
- **Agentic Investigation (June 17, 2026).** Opened to all Singularity customers. When a threat exceeds a preset threshold, Purple AI starts an investigation on its own, issues a verdict and can stop the threat; a verdict can trigger an action automatically or go to the analyst as a recommendation; each investigation produces "a complete, auditable chain of evidence"; autonomy is configurable (human-in-the-loop); activation is admin-controlled, role-based, one click, reversible. — [Techzine](https://www.techzine.eu/news/security/142237/sentinelone-launches-purple-ai-agentic-investigation-for-customers/); [SentinelOne press release](https://www.sentinelone.com/press/sentinelone-opens-purple-ai-agentic-investigation-to-all-customers-bringing-frontier-ai-directly-into-the-soc/)
- **Models.** Combines Anthropic Claude, OpenAI GPT and SentinelOne's proprietary "Ultraviolet" models; which model does what is not disclosed. — [Techzine](https://www.techzine.eu/news/security/142237/sentinelone-launches-purple-ai-agentic-investigation-for-customers/)
- **MCP.** Purple AI has an MCP Server so external AI frameworks can build on it; separately, an RSAC 2026 preview covers visibility and policy enforcement over MCP servers in customer environments. — [SentinelOne RSAC 2026 press release](https://sentinelone.com/press/sentinelone-unveils-new-ai-security-offerings-to-give-defenders-a-decisive-advantage)
- **Pricing unit.** Singularity Credits, a consumption currency for AI work. Free trial with a credit balance; after trial, continued use requires credits; "pricing, credit pack sizes, and the number of credits consumed per investigation are subject to change"; no prices disclosed. — [SentinelOne Purple AI notice](https://www.sentinelone.com/notice/purple-ai/); [Techzine](https://www.techzine.eu/news/security/142237/sentinelone-launches-purple-ai-agentic-investigation-for-customers/)
- **Criticism.** Techzine (2025) noted that how agentic earlier Purple AI capabilities were "is debatable". — [Techzine 2025](https://www.techzine.eu/news/security/130955/sentinelone-further-delivers-on-purple-ai-promise-with-new-athena-release). Techzine (2026) notes the "completely autonomous" framing sits alongside a configurable human-in-the-loop option and that the threshold mechanism is unexplained. — [Techzine 2026](https://www.techzine.eu/news/security/142237/sentinelone-launches-purple-ai-agentic-investigation-for-customers/)

### Inferences
- Auto-Triage's similarity analysis ("have many others seen and dismissed this exact pattern?") is a false-positive control that depends on cross-customer data, which an open-source single-tenant harness cannot replicate except through shared community rule/disposition feeds.
- "Propose a workflow to automate similar future incidents" at the end of an investigation is a useful pattern: the agent's output includes a candidate deterministic rule, shrinking future LLM spend.

### Gaps
- Published accuracy or time-saved numbers for Agentic Investigation: not found.
- Custom agent building in Purple AI (beyond hyperautomation workflows and the MCP server): not found.
- Threshold configuration details, rollback mechanics: not found.
- OneCon 2026 announcements: not found.

---

## 6. Cisco (Splunk AI agents, AI Defense, Foundation-sec models)

### Takeaway
Cisco's defensive agents live in Splunk Enterprise Security as a set of narrow task agents (triage, malware reversal, playbook authoring, SOP import, detection authoring), regrouped at .conf26 into four "workforce" groups with a governance group that grounds autonomy in SOPs and approvals. Cisco is the only vendor here that also released an open-weight security model (Foundation-sec-8B and a Reasoning variant) that a small team can self-host.

### Cited Findings
- **Named agents (ES 8.2 announcement, Sept 9, 2025; "being released", may be superseded).** Triage agent (evaluates, prioritises, explains alerts); Malware reversal agent (explains scripts line by line, extracts IOCs, flags evasion); AI playbook authoring (natural language to SOAR playbooks); Response importer (multimodal LLM imports SOC-written procedures into response plans); AI-enhanced detection library; personalised detection SPL generator. — [Help Net Security](https://www.helpnetsecurity.com/2025/09/09/cisco-splunk-enterprise-security-agentic-ai-powered-secops/)
- **.conf26 (Sept 16, 2026).** "Agentic SOC Workforce" in four groups: Detection and Security Engineering; Threat Hunting; Investigation and Response; Governance and Policy ("grounds autonomy in SOPs, exposure context, approvals, and auditability"). Enterprise Security Essentials and Premier editions both get agentic capabilities. 1,300+ integrations. AI observability covering token economics, performance and hallucinations. — [Splunk blog](https://www.splunk.com/en_us/blog/security/evolving-to-autonomous-defense-new-agentic-soc-capabilities.html)
- **Triage agent behaviour.** Narrows large alert volumes, auto-generates summaries and recommended actions, and can use SOAR connectors to pull data from external tools such as CrowdStrike (per a Japanese trade report, snippet). — [Nikkei BP](https://special.nikkeibp.co.jp/atclh/NXT/26/security_management_summer0825/p10/)
- **Human control framing.** Splunk's Cisco Live 2026 write-up: "agents assist, Splunk grounds the evidence, and humans stay in control". — [Splunk blog: Inside the Cisco Live Agentic SOC](https://www.splunk.com/en_us/blog/security/inside-the-cisco-live-agentic-soc.html)
- **Foundation-sec.** Foundation-sec-8B-Reasoning is an 8-billion-parameter open-weight security reasoning model on Hugging Face, licence permits on-prem, cloud-enclave or air-gapped deployment; Cisco calls it the first open-weight reasoning model built for security workflows (vendor claim). — [Cisco blog](https://blogs.cisco.com/security/foundation-sec-8b-reasoning-first-open-weight-security-reasoning-model); [Hugging Face](https://huggingface.co/fdtn-ai/Foundation-Sec-8B-Reasoning). A Cisco Live 2026 deck lists Splunk, Cisco CSIRT and Cisco XDR as pilot adopters. — [Cisco Live BRKAI-1244](https://www.ciscolive.com/c/dam/r/ciscolive/emea/docs/2026/pdf/BRKAI-1244.pdf)
- **AI Defense (securing agents).** GA in Feb 2026: guardrails for LLMs, discovery of AI apps, cataloguing of in-house and external MCP servers, automated red-teaming that runs on-prem, mapping to NIST / OWASP / MITRE AI frameworks. RSAC 2026 added an Explorer Edition for self-service model testing and an Agent Runtime SDK. — [The Register](https://www.theregister.com/2026/02/11/cisco_agentic_ai_update/); [MSSP Alert](https://www.msspalert.com/news/ciscos-agentic-ai-security-push-identity-control-and-soc-automation-are-colliding)
- **Splunk AI Agent Monitoring** (Observability Cloud): visualises agent workflows and tracks performance, cost, quality and behaviour. — [The Register](https://www.theregister.com/2026/02/11/cisco_agentic_ai_update/)
- **Criticism.** The Register's coverage is sceptical in tone about trusting agents with autonomous firewall changes and notes vague timelines ("deep into 2026") and no performance data. — [The Register](https://www.theregister.com/2026/02/11/cisco_agentic_ai_update/)

### Inferences
- "Response importer" (ingest a team's written SOPs and turn them into response plans the agents must follow) is a strong idea for small teams: the runbook, not the model, is the authority on what to do.
- A dedicated governance/policy component as a peer of the investigation agents (rather than a setting) is a pattern echoed by Elastic's Detection Watch and Cloudflare's code-enforced scope.
- Foundation-sec is the one artefact from this vendor group that an open-source harness can directly use offline.

### Gaps
- Whether Foundation-sec models actually power the shipped Splunk agents: not confirmed (pilot status only).
- Triggers, confidence/verdict format, approval mechanics, GA dates per agent: not found.
- Pricing unit for Splunk agents: not found (edition-bundled; Splunk is generally data-volume or workload priced, but I found no source tying agent usage to a unit).
- MCP in Splunk agents specifically: not found in the pages reached.

---

## 7. Zscaler (Agentic SOC, Red Canary)

### Takeaway
Zscaler's Agentic SOC (GA Sept 9, 2026) is a four-stage agent pipeline (triage, investigation, verdict, response) fed by inline zero-trust telemetry, a context graph, deception decoys and Red Canary detection content, with closed-loop containment through Zscaler's own inline controls and human experts behind it. It is closer to an MDR service with agents than a tool a team runs.

### Cited Findings
- **Agents.** Four agents by job: triage, investigation, verdict, response; individual triggers not specified. Reasoning powered by Anthropic and OpenAI models. — [Futurum](https://futurumgroup.com/insights/zscaler-launches-agentic-soc-betting-on-telemetry-over-model-horsepower/); [Help Net Security](https://helpnetsecurity.com/2026/09/09/zscaler-agentic-soc-solution)
- **Data.** Inline telemetry from a claimed 750 billion daily zero-trust transactions (vendor claim); context graph correlating inline signal with identity, device, cloud and third-party data; decoy mesh producing high-confidence signal by design; Avalor data fabric; Red Canary (acquired 2025) detection expertise; Symmetry Systems for data security posture. — [Futurum](https://futurumgroup.com/insights/zscaler-launches-agentic-soc-betting-on-telemetry-over-model-horsepower/)
- **Autonomy.** Closed-loop containment at machine speed via inline controls (isolate users, block C2, cut lateral movement), described as "without approval at each step"; human experts from Zscaler and Red Canary support continuous threat hunting. — [Futurum](https://futurumgroup.com/insights/zscaler-launches-agentic-soc-betting-on-telemetry-over-model-horsepower/); [Zscaler IR release](https://ir.zscaler.com/node/16516)
- **Numbers (vendor claim, Red Canary marketing).** Investigate threats "up to 10 times faster with 99.6% accuracy". — [Red Canary RSAC 2026 page](https://events.redcanary.com/rsac2026conference)
- **Analyst criticism (Futurum).** Agents are table stakes; the differentiators are telemetry and verifiers. Autonomy is bounded by verifier availability: ambiguous true positives and look-alike identities are where agents verify least reliably. Containment risk asymmetry ("isolating a compromised service account is recoverable; isolating the wrong executive during a live deal is not"); the location of the human gate is unspecified. Zscaler does not mediate endpoints, cloud control planes or identity systems, so adjudication depends on context it does not own. Investigation context is sent to two external frontier labs. Token costs scale with investigation depth and unit economics are undisclosed. — [Futurum](https://futurumgroup.com/insights/zscaler-launches-agentic-soc-betting-on-telemetry-over-model-horsepower/)

### Inferences
- Deception (decoys) as a deliberately high-precision signal source is a cheap false-positive control a small team can copy: any touch of a canary token or decoy credential is a near-certain true positive, so it is safe to wire to higher autonomy.
- Futurum's framing ("autonomy is bounded by verifier availability") is a useful design principle: grant autonomy per action class only where a deterministic or independent verifier exists.

### Gaps
- Pricing: not found.
- Custom agent building: not found.
- Evidence trail / confidence output format: not found.
- Zscaler's separate products for securing customers' AI agents were not researched in depth (search returned nothing specific).

---

## 8. Fortinet (FortiAI, FortiSOC)

### Takeaway
Fortinet is a follower here: FortiAI is expanding from interactive copilot to "agentic execution" across FortiAnalyzer, FortiSIEM, FortiSOAR and the new cloud-delivered FortiSOC, with a single triage/investigation/hunting agent and MCP for shared context. Public design detail is thin.

### Cited Findings
- **March 2026 (Accelerate 2026).** FortiAI expands across FortiAnalyzer, FortiSIEM, FortiSOAR and FortiSOC "to move beyond interactive copilots toward agentic execution"; "a dedicated agent" automates alert triage, investigation and threat hunting; MCP support maintains shared context and execution continuity across detection, investigation and response. FortiSOC previewed as a cloud service combining FortiAnalyzer, FortiSIEM, FortiSOAR and FortiTIP with a unified data model and "simplified subscription licensing". — [Help Net Security](https://www.helpnetsecurity.com/2026/03/10/fortinet-secops-platform-innovations/); [Fortinet press release](https://fortinet.gcs-web.com/news-releases/news-release-details/fortinet-advances-its-security-operations-platform-unified-soc)
- **August 2026 (single source, less corroborated).** FortiSOC reported GA; agentic layer branded FortiAI-Assist with autonomous investigation, AI-generated playbooks and MCP-based coordination across alerts, investigations, hunting, cases and response. — [techpartner.news](https://www.techpartner.news/news/fortinet-launches-unified-soc-platform-powered-by-agentic-ai-628017)
- **Managed option.** FortiGuard SOC-as-a-Service extended on the same architecture. — [Help Net Security](https://www.helpnetsecurity.com/2026/03/10/fortinet-secops-platform-innovations/)

### Inferences
- Fortinet's use of MCP as the context bus between its own products (rather than only as an external integration surface) suggests MCP is becoming the intra-suite glue, not just a third-party door.

### Gaps
- Named agents, triggers, verdict/confidence format, autonomy configuration, approval and rollback, custom agent building, pricing unit, published accuracy numbers, public criticism: all not found.

---

## 9. Check Point

### Takeaway
Check Point's agentic effort is aimed at network-policy operations, not SOC alert triage: agents reason over a live Network Knowledge Graph to write, tighten, troubleshoot and audit firewall policy, with authority set at the intent level and approvals for high-impact changes. It is the clearest example in this set of a "proposes configuration fixes" agent.

### Cited Findings
- **Agentic Network Security Orchestration Platform (reported May to June 2026; exact launch date varies by outlet).** Core is a proprietary Network Knowledge Graph, a live model updated with topology, traffic flows, asset dependencies and real-time configuration; a semantic layer infers the business intent behind existing (sometimes decades-old) firewall rules. — [techpartner.news](https://www.techpartner.news/news/check-point-launches-agentic-network-security-orchestration-platform-626885); [IT Brief](https://itbrief.co.uk/story/check-point-launches-agentic-network-security-platform)
- **Four agent capabilities.** Intent-to-Policy (natural-language requirement to risk-validated rules across multi-vendor firewalls); Zero Trust and Policy Tightening (analyses live traffic for shadow access and over-permissive rules, applies validated tightening); Autonomous Troubleshooting (reasons over topology, policy history and logs; claimed MTTR "from hours to minutes", vendor claim); Continuous Compliance (maps rules and changes to DORA, PCI-DSS, NIST continuously). — [techpartner.news](https://www.techpartner.news/news/check-point-launches-agentic-network-security-orchestration-platform-626885)
- **Autonomy.** Security teams set authority at the intent level and approve high-impact changes before execution; every agent action logged in a complete execution trace; agents work "within predefined guardrails and under continuous human oversight". — [techpartner.news](https://www.techpartner.news/news/check-point-launches-agentic-network-security-orchestration-platform-626885)
- **Evaluation investment.** Check Point signed an agreement to acquire the team and IP of Deepchecks (evaluation, observability, testing and monitoring of AI agents in production); one outlet ties this to an H2 2026 rollout. — [techpartner.news](https://www.techpartner.news/news/check-point-launches-agentic-network-security-orchestration-platform-626885); [rallies.ai](https://rallies.ai/news/check-point-launches-ai-orchestration-platform-acquires-deepchecks-team-to-expedite-h2-2026-rollout)
- **Earlier.** Infinity AI Copilot launched in preview January 2024 as an admin/analyst assistant (2024; superseded in emphasis). — [Analytics India Magazine](https://analyticsindiamag.com/deep-tech/check-point-software-launches-ai-tool-for-cybersecurity)
- **Securing others' agents.** Collaboration with Microsoft brings Check Point AI Guardrails, DLP and Threat Prevention to Copilot Studio agent runtime. — [Check Point press release](https://www.checkpoint.com/es/press-releases/check-point-software-collaborates-with-microsoft-to-deliver-enterprise-grade-ai-security-for-microsoft-copilot-studio/)

### Inferences
- "Infer the intent behind an existing rule before proposing to change it" is directly applicable to cloud IAM and security-group hygiene in a defensive harness: propose tightening only with a stated hypothesis about what the rule is for, validated against observed traffic.
- Buying an agent-evaluation company signals that production evaluation/observability of agents is treated as a core competency, not an afterthought.

### Gaps
- GA status as of November 2026, pricing, custom agent building, SOC-side triage agents, accuracy numbers, independent criticism: not found.

---

## 10. Cloudflare (Managed Defense harness, vulnerability harness, security-audit skill, Cloudforce One)

### Takeaway
Cloudflare has published the most design-relevant engineering material of any vendor here, and two of the three artefacts are effectively blueprints: (a) an evidence-grounded alert-investigation harness where application code, not the model, controls evidence and scope and checks every citation; (b) a vulnerability discovery and validation harness whose core rule is that the agent that checks a finding is never the one that found it. The seed of (b) is MIT-licensed.

### Cited Findings
**A. Agentic security operations harness (Managed Defense; blog Oct 7, 2026)** — [Cloudflare blog](https://blog.cloudflare.com/agentic-security-operations/)
- Pipeline: **Recon** is deterministic with no AI (fixed workflows make versioned API calls for identity, detection history, traffic baseline, enforcement outcome, network observations; each item stored with source, version and timestamp so "the same snapshot can be replayed"). **Triage**: Clef (Cloudflare's open-source decision model, on Workers AI) scores each new alert for likelihood of false positive. **Investigation**: a coordinator runs four specialists in parallel (traffic analysis, customer context, global telemetry, threat intelligence). **Synthesis**: an LLM agent combines typed specialist findings into one advisory and cannot fetch new evidence or pick classifications outside the approved vocabulary.
- Trigger: every new alert enters triage; high-likelihood false positives skip specialists; "known high-volume noise is deterministically classified as passive when it arrives" (visible as context, kept out of the active queue).
- Evidence grounding: a versioned evidence package records subject, scope, time anchor, admitted evidence, policy versions, sources and coverage gaps. "Specialists must cite items in that package"; code checks each citation for existence, investigation membership and claim support; invalid findings are "corrected or recorded as limitations".
- Three distinct absence states: not checked; checked with no match; checked with evidence supporting absence. "When the evidence is insufficient, it makes no classification or disposition recommendation." No numeric confidence scores.
- State: Workflows checkpoint stages so a failed stage reuses validated results; D1 for investigation/advisory state; R2 for evidence artefacts; Durable Objects for case chat; approved context from earlier alerts and cases is retrieved so prior conclusions carry forward.
- Models: Clef for scoring and classification selection from "a deterministically reduced list"; approved OpenAI and Anthropic frontier models for deeper analysis.
- Autonomy: advisory only. The analyst "remains responsible for the decision and any mitigation"; for fully managed customers, analysts (humans) can apply suggested rules.
- Lessons stated: a single general agent "hallucinated claims the evidence did not support"; three failure modes named: context becoming authority, scope drifting, failures disappearing. Fix was moving evidence collection and scope enforcement into application code and narrowing specialist tasks.
- Limits: beta covers only eligible application-security alerts; no accuracy or time-saved metrics published; continuous monitoring agents are "exploration", not shipped.

**B. Vulnerability harness (blog June 18, 2026)** — [Cloudflare blog: Build your own vulnerability harness](https://blog.cloudflare.com/build-your-own-vulnerability-harness)
- Thesis: "The harness is the bit that lasts"; models are swappable; one model discovers and a different one validates.
- Origin: a ~450-line skill; a single run found only about half the bugs that multiple runs found. Walls hit: context exhaustion, lack of persistence, no cross-repo reasoning. Turning it into a fleet pipeline took about six weeks: each skill phase became its own agent plus a database and orchestrator.
- Discovery stages: Recon (three parallel sub-agents write architecture.md and a threat model), Hunt (per attack class, sandboxed), Validate (plain code checks schema and paths first, then one isolated agent tries to disprove), Gapfill (enqueue hunts for thin area x attack-class cells), Dedup (deterministic code plus agents, cluster by root cause), Trace (cross-repo dependency graph), Feedback (rewrites queued prompts from validation failures), Report (a script, no model).
- State: one SQLite database keyed by (run_id, repo, stage); stages resume or retry. Each agent kept below about 25% of its context window. Zero-finding hunts flagged as shallow and requeued. Gotcha: transient provider errors can arrive as text in a 200 OK stream, so the orchestrator must classify response text or empty runs get logged as successes.
- "Wishlist" tool: agents request missing tools or environments; written 25,472 times across 128 repos, the most-used tool. Semgrep was wired in and invoked zero times in a month.
- False-positive controls: hunters must state attacker, boundary crossed and broken assumption before filing (enforced by schema ordering); every finding needs a PoC test that runs against the untouched codebase plus a proposed patch ("If there is no working PoC, we treat the finding as fake"); "If a Hunter is allowed to grade its own homework, it will confidently validate everything it outputs"; validators cannot file findings.
- Validation system: dedup by deterministic inverted indexes producing a short candidate list an agent reasons over (naive all-pairs LLM comparison is O(N^2)); a judgment agent pulls wiki, Jira, git and config context to decide production reachability and ownership, separating "exploitable now" from "real but latent" and "filed against the wrong component"; a Fixer adapts the patch, requires a clean fail-to-pass test flip, never merges, and "a human reviews every branch".
- Numbers (vendor-reported, point in time): 20,799 raw candidates, about 12,057 survived validation; 5,442 duplicates folded; 7,245 actionable; validation rejection rate fell from 40% to 11% after recon improvements; 128 repos, worker pools of 50 to 200. No recall figure is claimed, and the post says any such number would be speculative.
- Cost shape: most compute in the hunt stage; each gapfill pass costs about half the initial hunt; budgets per repo not per run; full scans run as periodic backlog sweeps, not per-PR checks.
- Productised as early-access "Vulnerability Discovery and Remediation" within Managed Defense. — [Cloudflare blog](https://blog.cloudflare.com/vulnerability-discovery-remediation/)

**C. security-audit skill (open source, MIT)** — [GitHub: cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill)
- Six phases: reconnaissance (architecture.md, coverage-ledger.json), coverage-led hunting with isolated hunters and coverage critics, candidate validation by a fresh verifier that tries to disprove, structured output to findings.json validated against a JSON schema, independent record verification, target-neutral reporting.
- Three finding states: confirmed (complete source trace and bounded observed result), needs_validation (exact unresolved fact recorded, no severity assigned), rejected.
- Target code only runs in an OS-enforced sandbox (no external network, allowlisted environment, resource limits, writes only to scratch paths); without one, leads stay needs_validation.
- Runs are additive: prior ledgers and findings are reused to target gaps; stale work is not counted as covered. Defaults to guidance mode; full audit only on explicit request.
- Third-party skill-scanner listings for derivative versions flagged prompt-injection risk in sub-agent spawning (signal, not verdict). — [skills.sh listing](https://www.skills.sh/sickn33/antigravity-awesome-skills/cloudflare-security-audit/security/agent-trust-hub)

### Inferences
- Cloudflare's three named failure modes (context becoming authority, scope drift, silent failures) and the remedy (deterministic recon, versioned evidence package, code-checked citations, three-state absence) are the most directly transferable design for an always-on defensive harness in this entire study.
- The explicit "no recommendation when evidence is insufficient" plus refusing to publish a confidence number contrasts with Google and CrowdStrike, which expose confidence levels; this is a real design fork.
- Even Cloudflare keeps the write path human: analysts apply rules, humans review every fix branch.

### Gaps
- Cloudforce One-branded agents specifically: not found; the agentic work is published under Managed Defense and the security team, and I found no source tying it to Cloudforce One.
- Cloudflare's products for securing customers' agents (AI Security for Apps, MCP server portals): not researched; search returned nothing specific.
- Pricing for Managed Defense agentic features: not found.
- Whether the full harness (beyond the skill) has been open-sourced since June 2026: not confirmed (the post said it "should follow shortly").

---

## 11. Datadog (Bits AI Security Analyst, Cloud SIEM)

### Takeaway
Bits Security Analyst is an alert-triggered single investigator inside Cloud SIEM with a notably conservative scope model: it only investigates rules Datadog has judged it can investigate confidently, outputs a binary Benign/Suspicious verdict with step-by-step queries, and takes no response action itself. Its org-context file (Bits.md) and expiring "situational context" entries are a simple, copyable memory design.

### Cited Findings
- **Trigger.** Once enabled, eligible rules above medium severity begin autonomous investigations by default; controls: minimum severity, per-rule enable/disable, and a signal query filter. — [Datadog docs](https://docs.datadoghq.com/bits_ai/bits_security_analyst.md)
- **Eligibility gate.** "Datadog analyzes your rules, including custom rules, to decide whether it can confidently investigate their signals"; depends on whether the log source has an investigation capability and whether the agent can investigate that specific rule; ineligible rules are viewable. Supported sources include AWS CloudTrail, GuardDuty (specific finding types), Azure, GCP, Kubernetes, GitHub, GitLab, Okta, Entra ID, Google Workspace, Microsoft 365, CrowdStrike, SentinelOne, Slack, Snowflake, 1Password, Cloudflare, email phishing and others. — [Datadog docs](https://docs.datadoghq.com/bits_ai/bits_security_analyst.md)
- **Method.** Uses MITRE ATT&CK as a foundation; plans and executes each step, adapting to observed evidence. — [Datadog blog](https://datadoghq.com/blog/bits-ai-security-analyst/)
- **Output and reasoning display.** Verdict recommendation of Benign or Suspicious; side panel shows overall conclusion and key evidence, suggested next steps (remediation, rule suppression or tuning), and investigative steps with the data queries, embedded results, links to full queries and per-step analysis. — [Datadog docs](https://docs.datadoghq.com/bits_ai/bits_security_analyst.md)
- **Human follow-up actions (not agent actions).** Create a pre-populated work item, run a workflow from a SOAR blueprint, declare an incident, add a rule suppression, archive the signal, give feedback. Slack/Jira notifications auto-updated with the conclusion; notification rules can key on `@workflow.bits_investigator.state:*`. — [Datadog docs](https://docs.datadoghq.com/bits_ai/bits_security_analyst.md)
- **Memory / context.** Knowledge Sources: "General Org Context (Bits.md)", org-wide instructions applied to all investigations; "Situational Context" entries with title, description, enabled status and optional expiration date. — [Datadog docs](https://docs.datadoghq.com/bits_ai/bits_security_analyst.md)
- **Controls.** Zero-retention and zero-training agreements with third-party AI providers, granular RBAC, rate limits and cost controls; credentials for third-party sources held in Actions Catalog connections. Not available on gov sites. A standalone version deployable "in any SIEM" is in preview. — [Datadog product page](https://www.datadoghq.com/product/ai/bits-security-analyst/)
- **Pricing.** Not published for this agent; at DASH 2025 pricing "has yet to be finalized" (2025). — [TechTarget](https://techtarget.com/searchitoperations/news/366625992/Datadog-AI-agent-observability-security-seek-to-boost-trust). A pricing-tracker site reports Datadog introduced "AI Credits" as a metering unit in September 2026 with Bits AI SRE GA (third-party tracker; not confirmed for the security agent). — [usagepricing.com](https://www.usagepricing.com/blueprint/activity/datadog-2026-10-23-ai-guard-token-pricing)
- **Numbers (vendor claim).** Press release headline: reduces threat investigation time "up to 98%", with investigations as fast as 30 seconds. — [Datadog press release](https://www.datadoghq.com/ko/about/latest-news/press-releases/bits-ai-security-analyst-reduces-threat-investigation-time/)

### Inferences
- Per-rule eligibility ("we only investigate what we know we can investigate well") is the strongest scope-based false-positive control in this group and is easy to copy: maintain an explicit allowlist of detection types with a tested investigation recipe and refuse the rest.
- Expiring situational context ("pen test running until Friday", "migration in progress") is a lightweight answer to the benign-true-positive problem that needs no ML.
- A binary verdict with no confidence score mirrors Cloudflare's stance; the investigation trail is the trust mechanism.

### Gaps
- Confirmed pricing unit and price for the security analyst: not found.
- Accuracy/false-negative data, GA status as of Nov 2026, quotas: not found.
- Custom agents or user-authored investigation recipes: not found (custom rules need Datadog support to become eligible).
- Independent criticism: not found.

---

## 12. Elastic (Attack Discovery, AI Assistant, Agent Builder, AlertZero)

### Takeaway
Elastic's stack is the most composable and the most self-hostable of the group: Attack Discovery (LLM correlation of alerts into attack narratives) can be run manually, on a schedule, from a workflow or from an Agent Builder conversation, with bring-your-own LLM connector. AlertZero (tech preview Oct 2026) packages four "Watches" with per-task autonomy settings, a shared investigation record, and a hard rule that inconclusive assessments go to a human.

### Cited Findings
- **Attack Discovery.** Uses LLMs to analyse alerts and group related ones into a "discovery" with title, summary, alert count, MITRE ATT&CK mapping, implicated users and hosts, possible threat actor. Runs from the UI (manual or scheduled), an automated workflow, or an Agent Builder conversation, all using the same analysis steps. Requires an LLM connector (Elastic Managed LLMs or bring your own); GA on Serverless and Stack. — [Elastic docs: Attack Discovery](https://www.elastic.co/docs/solutions/security/ai/attack-discovery)
- **Chaining pattern.** Attack Discovery generates an alert that triggers a Workflow, which invokes Agent Builder to analyse the findings (worked APT example). — [Elastic Security Labs](https://www.elastic.co/security-labs/speeding-apt-attack-discovery-confirmation-with-attack-discovery-workflows-and-agent-builder)
- **Agent Builder.** Can launch Attack Discovery via an `attack-discovery-generator` skill; includes a built-in Threat Hunting agent that synthesises Alerts, Attack Discovery and Entity Risk Scores; the older AI Assistant coexists and users can revert to it; Agent Builder was opt-in in 9.3. — [Elastic docs: run from Agent Builder](https://www.elastic.co/docs/solutions/security/ai/attack-discovery/run-attack-discovery-from-agent-builder); [Elastic docs: AI for security](https://www.elastic.co/docs/solutions/security/ai)
- **AlertZero (announced Oct 8, 2026; technical preview).** Four agent groups ("Watches"), each on its own triggers or schedule, writing to a shared investigation record: Triage Watch (enriches alerts, decides real vs noise, closes noise with a written reason; Attack Discovery runs inside it); Hunt Watch (continuous hunting guided by threat research); Detection Watch (learns from the others, proposes tuning for noisy rules or new rules; cannot change a rule without approval); Forensics Watch (malware analysis, exploit path tracing). — [SiliconANGLE](https://siliconangle.com/2026/10/08/elastics-alertzero-puts-ai-agents-to-work-on-security-alert-overload/)
- **Autonomy.** Customers set autonomy per Watch down to individual tasks; even at the most autonomous setting, an inconclusive assessment requires a human decision. Analysts can switch models mid-investigation. — [SiliconANGLE](https://siliconangle.com/2026/10/08/elastics-alertzero-puts-ai-agents-to-work-on-security-alert-overload/)
- **Custom building.** Customers can build their own workflows from the same Agent Builder skills and Elastic Workflows automation that Elastic used to build AlertZero. — [SiliconANGLE](https://siliconangle.com/2026/10/08/elastics-alertzero-puts-ai-agents-to-work-on-security-alert-overload/)
- **Deployment.** Preview for Elastic Cloud and also self-managed and air-gapped deployments (per SiliconANGLE); Elastic docs list AlertZero as Serverless Preview and "planned" for Elastic Stack. — [SiliconANGLE](https://siliconangle.com/2026/10/08/elastics-alertzero-puts-ai-agents-to-work-on-security-alert-overload/); contradicted in part by [Elastic docs](https://www.elastic.co/docs/solutions/security/ai/attack-discovery)
- **Analyst view.** Constellation Research frames Elastic's bet as native Workflows plus a data-centric approach. — [Constellation Research](https://www.constellationr.com/insights/news/elastic-security-bets-native-workflows-data-centric-approach)

### Inferences
- "Detection Watch learns from the other three and proposes rule tuning" is the feedback loop most vendors lack publicly: triage outcomes become proposed detection-as-code changes, gated by approval.
- The Watches design (separate agents on separate triggers sharing one investigation record) is a blackboard architecture rather than orchestrator-to-subagent delegation, and it is the pattern closest to an always-on harness.
- "Close noise with a written reason" is a minimal audit requirement worth adopting verbatim.

### Gaps
- Pricing for AlertZero / Agent Builder: not found.
- Anonymisation, default alert window, hallucination controls for Attack Discovery: not on the page I reached (earlier Elastic versions documented field anonymisation; not re-confirmed).
- Accuracy numbers: not found. The SiliconANGLE summary I obtained included a garbled example about a July incident that I could not verify and have excluded.
- Self-managed availability of AlertZero is stated differently by SiliconANGLE and Elastic docs (see above).

---

## 13. Cross-cutting: shared patterns, differences, and what these products do not do for a small team

### Takeaway
Almost every vendor has converged on the same skeleton: alert-triggered triage and investigation agents that are read-heavy and produce a verdict plus evidence trail, sitting on the vendor's own data lake/graph, with deterministic workflow engines as the "hands", MCP as the integration surface, per-step approval for high-impact actions, and credit-based consumption pricing. They differ on whether confidence is a number or a refusal to answer, on how much is actually GA, and on who owns the write path. None of them is built for a small team that lacks the vendor's telemetry platform, and almost none look at source code.

### Cited Findings
**Shared patterns**
- **Alert-triggered triage first, everything else later.** Triage/investigation is the first GA agent at CrowdStrike ([IR release](https://ir.crowdstrike.com/node/14156/pdf)), Microsoft (phishing triage; [D3](https://d3security.com/blog/agentic-soc-for-microsoft-sentinel/)), Google ([docs](https://docs.cloud.google.com/chronicle/docs/secops/triage-agent)), SentinelOne ([blog](https://www.sentinelone.com/blog/the-purple-ai-athena-release/)), Datadog ([docs](https://docs.datadoghq.com/bits_ai/bits_security_analyst.md)), Splunk ([Help Net Security](https://www.helpnetsecurity.com/2025/09/09/cisco-splunk-enterprise-security-agentic-ai-powered-secops/)). Hunting and detection-engineering agents are mostly preview in 2026 ([Google](https://cloud.google.com/blog/products/identity-security/next26-redefining-security-for-the-ai-era-with-google-cloud-and-wiz); [Elastic via SiliconANGLE](https://siliconangle.com/2026/10/08/elastics-alertzero-puts-ai-agents-to-work-on-security-alert-overload/)).
- **Specialists over one general agent.** Palo Alto ("instead of one monolithic model"; [LIVEcommunity](https://live.paloaltonetworks.com/t5/community-blogs/architecting-autonomous-secops-cortex-agentix/ba-p/1255740)), CrowdStrike orchestrator plus specialists ([blog](https://crowdstrike.com/en-us/blog/crowdstrike-delivers-next-evolution-of-agentic-soc)), Zscaler four agents ([Futurum](https://futurumgroup.com/insights/zscaler-launches-agentic-soc-betting-on-telemetry-over-model-horsepower/)), Cloudflare coordinator plus four specialists, adopted explicitly because a single general agent hallucinated unsupported claims ([Cloudflare](https://blog.cloudflare.com/agentic-security-operations/)).
- **Deterministic automation stays as the execution layer.** Palo Alto wraps playbooks as typed Actions ([blog](https://www.paloaltonetworks.com/blog/?p=350944)); CrowdStrike pairs agents with SOAR workflows ([blog](https://crowdstrike.com/en-us/blog/crowdstrike-delivers-next-evolution-of-agentic-soc)); Elastic Workflows ([Security Labs](https://www.elastic.co/security-labs/speeding-apt-attack-discovery-confirmation-with-attack-discovery-workflows-and-agent-builder)); Cloudflare recon and reporting use no model at all ([Cloudflare](https://blog.cloudflare.com/build-your-own-vulnerability-harness)).
- **MCP is universal as the integration surface.** Palo Alto ([press](https://www.paloaltonetworks.com/company/press/2025/palo-alto-networks-unveils-cortex-agentix-to-build--deploy-and-govern-the-agentic-workforce-of-the-future)), CrowdStrike managed MCP server GA ([blog](https://crowdstrike.com/en-us/blog/crowdstrike-delivers-next-evolution-of-agentic-soc)), Microsoft Sentinel MCP server ([The Hacker News](https://thehackernews.com/2025/09/microsoft-expands-sentinel-into-agentic.html)), Google remote MCP GA ([blog](https://cloud.google.com/blog/products/identity-security/next26-redefining-security-for-the-ai-era-with-google-cloud-and-wiz)), SentinelOne ([press](https://sentinelone.com/press/sentinelone-unveils-new-ai-security-offerings-to-give-defenders-a-decisive-advantage)), Fortinet ([Help Net Security](https://www.helpnetsecurity.com/2026/03/10/fortinet-secops-platform-innovations/)). A2A is mentioned only by Google, in its Agent Gateway ([blog](https://cloud.google.com/blog/products/identity-security/next26-redefining-security-for-the-ai-era-with-google-cloud-and-wiz)).
- **Per-step or per-workflow autonomy dial with human approval for high-impact actions.** Palo Alto ([blog](https://www.paloaltonetworks.com/blog/?p=350944)), CrowdStrike ([Agentic SOAR page](https://www.crowdstrike.com/en-us/platform/charlotte-ai/agentic-soar/)), Elastic per-task ([SiliconANGLE](https://siliconangle.com/2026/10/08/elastics-alertzero-puts-ai-agents-to-work-on-security-alert-overload/)), Check Point intent-level authority ([techpartner.news](https://www.techpartner.news/news/check-point-launches-agentic-network-security-orchestration-platform-626885)), SentinelOne ([Techzine](https://www.techzine.eu/news/security/142237/sentinelone-launches-purple-ai-agentic-investigation-for-customers/)).
- **Human-editable organisational memory and feedback loops.** CrowdStrike local context layer ([blog](https://crowdstrike.com/en-us/blog/crowdstrike-delivers-next-evolution-of-agentic-soc)), Datadog Bits.md and expiring situational context ([docs](https://docs.datadoghq.com/bits_ai/bits_security_analyst.md)), Microsoft feedback stored in memory ([Learn](https://learn.microsoft.com/en-us/copilot/security/developer/custom-agent-overview)), Google thumbs feedback ([docs](https://docs.cloud.google.com/chronicle/docs/secops/triage-agent)).
- **Multi-model and bring-your-own-model.** CrowdStrike ([blog](https://crowdstrike.com/en-us/blog/crowdstrike-delivers-next-evolution-of-agentic-soc)), SentinelOne ([Techzine](https://www.techzine.eu/news/security/142237/sentinelone-launches-purple-ai-agentic-investigation-for-customers/)), Zscaler ([Futurum](https://futurumgroup.com/insights/zscaler-launches-agentic-soc-betting-on-telemetry-over-model-horsepower/)), Elastic ([SiliconANGLE](https://siliconangle.com/2026/10/08/elastics-alertzero-puts-ai-agents-to-work-on-security-alert-overload/)), Cloudflare (different model for discovery and validation; [Cloudflare](https://blog.cloudflare.com/build-your-own-vulnerability-harness)).
- **Consumption pricing in vendor credits.** Microsoft SCUs ([pricing](https://www.microsoft.com/en-us/security/pricing/microsoft-security-copilot/)), CrowdStrike Charlotte AI credits with credit caps ([AgentWorks page](https://www.crowdstrike.com/en-us/platform/charlotte-ai/charlotte-ai-agentworks/)), SentinelOne Singularity Credits ([notice](https://www.sentinelone.com/notice/purple-ai/)). Only Microsoft publishes a unit price.
- **A second product line that secures other people's agents.** Prisma AIRS ([Palo Alto](https://www.paloaltonetworks.com/blog/?p=354545)), Cisco AI Defense ([The Register](https://www.theregister.com/2026/02/11/cisco_agentic_ai_update/)), Google Model Armor and Agent Gateway ([blog](https://cloud.google.com/blog/products/identity-security/next26-redefining-security-for-the-ai-era-with-google-cloud-and-wiz)), Check Point guardrails for Copilot Studio ([press](https://www.checkpoint.com/es/press-releases/check-point-software-collaborates-with-microsoft-to-deliver-enterprise-grade-ai-security-for-microsoft-copilot-studio/)).

**Where they differ**
- **Confidence as a number vs refusal.** Google outputs a confidence level ([docs](https://docs.cloud.google.com/chronicle/docs/secops/triage-agent)); CrowdStrike routes on "high confidence" ([VentureBeat](https://venturebeat.com/security/crowdstrikes-ai-slashes-soc-workloads-over-40-hours-a-week/)); Datadog gives a binary verdict ([docs](https://docs.datadoghq.com/bits_ai/bits_security_analyst.md)); Cloudflare gives no score and no recommendation when evidence is insufficient, with three explicit absence states ([Cloudflare](https://blog.cloudflare.com/agentic-security-operations/)); Elastic forces inconclusive cases to a human ([SiliconANGLE](https://siliconangle.com/2026/10/08/elastics-alertzero-puts-ai-agents-to-work-on-security-alert-overload/)).
- **False-positive control mechanism.** Scope allowlists (Datadog per-rule eligibility; Microsoft per-alert-class agents); cross-customer similarity (SentinelOne); benchmark against in-house MDR analysts (CrowdStrike); independent adversarial verifier with mandatory PoC (Cloudflare); high-precision signal sources such as decoys (Zscaler). Sources as cited in each section above.
- **Who owns the write path.** Zscaler claims closed-loop containment "without approval at each step" ([Futurum](https://futurumgroup.com/insights/zscaler-launches-agentic-soc-betting-on-telemetry-over-model-horsepower/)); SentinelOne can auto-stop above a threshold ([Techzine](https://www.techzine.eu/news/security/142237/sentinelone-launches-purple-ai-agentic-investigation-for-customers/)); Google TIN, Datadog Bits and Cloudflare's harness are advisory only (sources above); CrowdStrike takes no automated response action by default ([Agentic SOAR page](https://www.crowdstrike.com/en-us/platform/charlotte-ai/agentic-soar/)).
- **Agent identity.** Microsoft offers a dedicated Entra Agent ID or a borrowed user account ([Learn](https://learn.microsoft.com/en-us/copilot/security/agents-overview)); Palo Alto agents inherit the invoking user's RBAC ([blog](https://www.paloaltonetworks.com/blog/?p=350944)); CrowdStrike and Google have agent identity directories ([CrowdStrike](https://www.crowdstrike.com/en-us/platform/charlotte-ai/agentic-soar/); [Google](https://cloud.google.com/blog/products/identity-security/next26-redefining-security-for-the-ai-era-with-google-cloud-and-wiz)).
- **Custom agent definition format.** Microsoft converges on a YAML manifest ([Learn](https://learn.microsoft.com/en-us/copilot/security/developer/custom-agent-overview)); Palo Alto and CrowdStrike use no-code natural-language builders (sources above); Elastic exposes skills plus workflows ([SiliconANGLE](https://siliconangle.com/2026/10/08/elastics-alertzero-puts-ai-agents-to-work-on-security-alert-overload/)); Cloudflare ships a plain skill folder with JSON schemas and validator scripts ([GitHub](https://github.com/cloudflare/security-audit-skill)).
- **Maturity gap between keynote and GA.** CrowdStrike's orchestrator and certified pipelines were pre-beta in Sept 2026 ([blog](https://crowdstrike.com/en-us/blog/crowdstrike-delivers-next-evolution-of-agentic-soc)); Microsoft's broader triage and analyst agents were preview in mid-2026 ([D3](https://d3security.com/blog/agentic-soc-for-microsoft-sentinel/)); Google's hunting and detection agents preview ([blog](https://cloud.google.com/blog/products/identity-security/next26-redefining-security-for-the-ai-era-with-google-cloud-and-wiz)); Elastic AlertZero tech preview ([SiliconANGLE](https://siliconangle.com/2026/10/08/elastics-alertzero-puts-ai-agents-to-work-on-security-alert-overload/)).

**What they conspicuously do not do (or cannot do for a small team)**
- **They reason over the vendor's own telemetry.** Microsoft's reasoning "largely stops at Microsoft telemetry" ([D3](https://d3security.com/blog/agentic-soc-for-microsoft-sentinel/)); Google TIN only processes data ingested through SecOps SIEM ([docs](https://docs.cloud.google.com/chronicle/docs/secops/triage-agent)); AgentiX inside Cortex is limited to Palo Alto products ([Techzine](https://www.techzine.eu/blogs/security/135814/palo-alto-cortex-agentix-gives-soar-much-needed-ai-update)); Zscaler does not mediate endpoints, cloud control planes or identity systems ([Futurum](https://futurumgroup.com/insights/zscaler-launches-agentic-soc-betting-on-telemetry-over-model-horsepower/)).
- **Source code is mostly out of scope.** Of the twelve, only Cloudflare's vulnerability harness and Google/Wiz Skills operate on repositories and propose patches ([Cloudflare](https://blog.cloudflare.com/build-your-own-vulnerability-harness); [Google](https://cloud.google.com/blog/products/identity-security/next26-redefining-security-for-the-ai-era-with-google-cloud-and-wiz)); the SOC agents investigate alerts and do not open pull requests.
- **Little published ground truth.** Published numbers are agreement-with-own-analysts or time-saved estimates built from assumed per-alert minutes ([CrowdStrike](https://ir.crowdstrike.com/node/14156/pdf)); Cloudflare explicitly declines to claim recall because there is no labelled ground truth ([Cloudflare](https://blog.cloudflare.com/build-your-own-vulnerability-harness)).
- **Capacity and cost are opaque.** Google has no queue for overflow alerts ([docs](https://docs.cloud.google.com/chronicle/docs/secops/triage-agent)); SentinelOne says credits per investigation are subject to change ([notice](https://www.sentinelone.com/notice/purple-ai/)); Microsoft's included pool is characterised by a practitioner as exhaustible by one heavy analyst in days ([Caleb McDowell](https://calebamcdowell.substack.com/p/security-copilot-in-microsoft-365)); Futurum notes token cost scales with investigation depth with no unit economics disclosed ([Futurum](https://futurumgroup.com/insights/zscaler-launches-agentic-soc-betting-on-telemetry-over-model-horsepower/)).
- **Investigation data leaves to third-party model providers.** Flagged by Futurum for Zscaler ([Futurum](https://futurumgroup.com/insights/zscaler-launches-agentic-soc-betting-on-telemetry-over-model-horsepower/)); Datadog mitigates with zero-retention agreements ([product page](https://www.datadoghq.com/product/ai/bits-security-analyst/)). Self-hostable options in this set are Cisco's open-weight Foundation-sec model ([Cisco](https://blogs.cisco.com/security/foundation-sec-8b-reasoning-first-open-weight-security-reasoning-model)), Elastic with a bring-your-own LLM connector ([docs](https://www.elastic.co/docs/solutions/security/ai/attack-discovery)) and Cloudflare's MIT skill ([GitHub](https://github.com/cloudflare/security-audit-skill)).

### Inferences
- **Design ideas worth borrowing, ranked by how well-evidenced and transferable they are:**
  1. Evidence package plus code-checked citations, deterministic recon, three absence states, no verdict on insufficient evidence (Cloudflare).
  2. Finder is never the verifier; different model for validation; no PoC means no finding; fixer never merges (Cloudflare).
  3. Typed Action contracts with per-case action pre-filtering; errors as evidence (Palo Alto).
  4. Explicit eligibility allowlist of detection types the agent may investigate (Datadog).
  5. Declarative agent manifest: instructions, tools, trigger, identity, feedback memory (Microsoft).
  6. Org context file plus expiring situational context (Datadog); per-org correction memory (CrowdStrike).
  7. Three-stage investigation loop with a deliberate post-alert delay and parallel enrichment (Google).
  8. Separate always-on "watches" writing to one shared investigation record; detection-tuning agent that only proposes (Elastic).
  9. Per-step autonomy flags, credit/budget caps per agent, token consumption surfaced per investigation (CrowdStrike, Google).
  10. Persistence before parallelism: one SQLite database keyed by run/repo/stage, resumable stages, shallow-run detection (Cloudflare).
- **The realistic autonomy ceiling in shipped products is "auto-close benign, auto-escalate suspicious, propose everything else".** Fully autonomous containment exists mainly where the vendor owns the enforcement point (Zscaler inline, SentinelOne endpoint).
- **Gap an open-source harness can fill:** a single system that spans code, cloud, identity and logs for a team with no SIEM contract, keeps data local or with a provider of the team's choice, publishes its evaluation method, and exposes cost per investigation. None of the twelve offers that combination.
- "Autonomy is bounded by verifier availability" (Futurum's phrase about Zscaler) generalises: every vendor's most autonomous feature sits where a cheap independent check exists (known-benign similarity, decoy touch, PoC test flip).

### Gaps
- **Public incidents or documented failures of these specific agents** (wrong auto-containment, prompt injection against a vendor SOC agent, data leakage): none found in my searches. This is absence of evidence from a limited search, not evidence that none occurred.
- **Practitioner criticism from Reddit r/cybersecurity:** my search did not surface product-specific threads. An academic study analysed 892 Reddit posts on practitioner LLM use ([arXiv 2604.09998](https://arxiv.org/pdf/2604.09998)) but I did not read its findings, so I cite it only as a lead.
- **Ignite 2026 (Microsoft, typically November) and Black Hat 2026 announcements** were not surfaced by my searches; Microsoft's section may lag by one release cycle.
- **Rollback of agent actions:** no vendor source I reached describes an undo mechanism beyond audit logs and "reversible activation". Treat rollback as undocumented across the group.
- **Knowledge-graph internals** (CrowdStrike Enterprise Graph, Sentinel graph schema, Zscaler context graph, Check Point Network Knowledge Graph): named in marketing, with no schema-level detail found.
- **Independent accuracy benchmarks** comparing these agents: not found.
- Software Analyst Cyber Research, Forrester blogs and tl;dr sec were suggested sources; I did not reach relevant pieces from them within the search budget.
