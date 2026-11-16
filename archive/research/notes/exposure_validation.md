# Exposure management, attack-surface management and automated security validation: product-design and safety notes (as of November 2026)

Reading notes for the report writer:
- Almost everything below is vendor self-description. Items are marked "(vendor claim)" where they are marketing or unaudited. I found no independent audit of any vendor's safety guarantees.
- Several facts come from search-result summaries of a page, not a full read of the page. Those are marked "(search summary)" and deserve a lighter weight.
- No exploit or attack-technique detail is recorded, by design.
- "Not found" means I searched and found nothing public, not that the feature is absent.

## XBOW

### Takeaway
XBOW publishes the most detailed safety architecture of the group: scope is fixed at launch and enforced outside the model (DNS-level egress proxy), every action passes an independent "Guardian" model that never sees the agent's justification, and deterministic health monitors auto-pause the run. Its public track record (HackerOne leaderboard, open benchmark) has been criticised for saying nothing about false-positive rates.

### Cited Findings
- What it tests: web applications, by autonomous agents; described as "a coordinated system of autonomous agents, deterministic validators, and real offensive security tooling" (vendor claim, search summary) — [XBOW platform page](https://xbow.com/platform)
- Scope model: every domain is classified into one of three tiers (tier names are in an image and not in the text). Boundary rules are enforced by an egress proxy at the DNS layer; lookups for out-of-boundary domains return `BLOCKED` — [XBOW: autonomous agent safety guardrails](https://xbow.com/blog/autonomous-agent-safety-guardrails)
- "Scope is locked at launch"; there is no runtime path for the agent to expand its own scope — [XBOW: autonomous agent safety guardrails](https://xbow.com/blog/autonomous-agent-safety-guardrails)
- Protected URLs: URL patterns inside attackable domains can be marked `auth-only` (reachable for login, never attacked) or `blocked` (inaccessible). Password reset, account deletion and payment endpoints are the named examples — [XBOW: autonomous agent safety guardrails](https://xbow.com/blog/autonomous-agent-safety-guardrails)
- Safety checker ("Guardian Model"): an independent model, separate from the attack agent's reasoning chain, reviews every action before execution and scores it on several safety dimensions. It distinguishes endpoints merely visited from endpoints attacked. "The Guardian cannot be reasoned with, convinced, or bypassed by the solver agent"; it sees the proposed action, not the agent's justification — [XBOW: autonomous agent safety guardrails](https://xbow.com/blog/autonomous-agent-safety-guardrails)
- Isolation and rate limiting: each agent runs as a separate OS user on a shared attack container; a MITM proxy enforces per-user outbound rate limits, target allowlisting and per-user request logging. No numeric limits are published — [XBOW: autonomous agent safety guardrails](https://xbow.com/blog/autonomous-agent-safety-guardrails)
- Auto-pause: deterministic health monitoring tracks three signals (target uptime, authentication health, rate-limiting/WAF detection). Listed pause reasons: target-unhealthy, account-locked, captcha-blocked, WAF-blocked, site-unavailable. "The deployment stays up during a pause; only agent processes stop" — [XBOW: autonomous agent safety guardrails](https://xbow.com/blog/autonomous-agent-safety-guardrails)
- Proof and audit: agents debrief into a shared "worldview" (endpoint coverage and threat model); only debriefs that pass adjudication are admitted. Each finding has a full agent trace (logged request, model reasoning, interpretation of response), with typed audit events — [XBOW: autonomous agent safety guardrails](https://xbow.com/blog/autonomous-agent-safety-guardrails)
- XBOW says a validator requires objective proof before a finding is surfaced (vendor claim, search summary) — [XBOW platform page](https://xbow.com/platform)
- Human role: XBOW's guidance says humans define scope, approve sensitive actions and own outcomes, and that buyers should ask any vendor whether testing can be paused or constrained and whether there is a kill switch (search summary) — [XBOW: ethical considerations](https://xbow.com/blog/ethical-considerations-ai-pentesting); [XBOW: AI pentest vendor red flags](https://xbow.com/blog/ai-pentest-vendors-red-flags)
- A whitepaper "Safety Guardrails in Autonomous Security Testing" exists; I could not read its contents — [XBOW whitepaper](https://xbow.com/whitepapers/safety-guardrails-autonomous-security-testing)
- Track record (vendor claim): about 1,060 vulnerabilities submitted on HackerOne, reaching the top US leaderboard spot; findings were automated but reviewed by XBOW's security team before submission to comply with HackerOne's automation policy (search summary) — [XBOW: how we did it](https://xbow.com/blog/top-1-how-xbow-did-it/)
- Criticism: Hacker News commenters noted the leaderboard rank says little about false positives and the write-up does not give a false-positive count (search summary) — [HN thread](https://hn.svelte.dev/item/44367548)
- Criticism: ZeroPath argues XBOW's open benchmark reports only percentage of challenges solved, does not measure false positives, and contains variable names and comments that can hint at the answer (competitor source, search summary) — [ZeroPath: toward actual benchmarks](https://zeropath.com/blog/toward-actual-benchmarks)
- A third-party review lists "scope control, protected URLs, safe validation, full audit logs" as production guardrails and says the REST API is labelled Preview (search summary) — [CodeAnt review](https://codeant.ai/blogs/xbow-features)

### Inferences
- The transferable pattern is separation of duties: the reasoning agent proposes, a network-layer control and a separate reviewer dispose. Scope lives in infrastructure the model cannot edit, and the reviewer is deliberately blind to the agent's persuasion.
- "Visited vs attacked" is a useful two-level permission for any harness: read access can be broader than active-test access.
- The pause reasons are a ready-made list of health signals a defensive harness should watch for on any target it touches.
- The article describes automatic pauses but no manual kill switch or human approval step, while XBOW's other posts say humans approve sensitive actions. The two are not reconciled in what I read.

### Gaps
- Pricing unit: not found. Deployment model beyond SaaS: not found.
- Whether adjudication of findings is LLM-based or deterministic: not stated.
- Remediation re-test workflow: not found.
- No independent measurement of XBOW's false-positive rate or of any harm caused: not found.

## Horizon3.ai (NodeZero)

### Takeaway
NodeZero is an agentless, self-service autonomous pentest for internal, external, cloud and Kubernetes environments, with scope set as include/exclude IP ranges and safe defaults for exploitation types. Its public docs are precise about scope mechanics but I found no published list of specific "do no harm" guarantees.

### Cited Findings
- What it tests: internal, external, cloud and Kubernetes pentests, plus Rapid Response, Tripwires, Phishing Impact Testing and AD Password Audit; a web-app test is listed — [NodeZero product page](https://www.horizon3.ai/nodezero)
- Web application testing was added as an extension of "production-safe autonomous pentesting" (vendor claim, headline only) — [01net press item](https://www.01net.it/horizon3s-nodezero-ai-hacker-extends-production-safe-autonomous-pentesting-to-web-applications/)
- Deployment: "Internal tests are run from a free Docker host or open virtualization appliance (OVA)"; external tests run from Horizon3's cloud. "No agents." Each test gets "dedicated, ephemeral resources" in "an isolated virtual private cloud network" — [NodeZero product page](https://www.horizon3.ai/nodezero)
- Cadence: on demand and scheduled ("schedule tests to run without setup", search summary) — [Horizon3 products](https://www.horizon3.ai/products)
- Scope definition (internal): Include options are Intelligent Scope, full RFC 1918, or custom IPs/subnets. Intelligent Scope starts from the /16 of the NodeZero host and expands organically. Auto-expand works only within private RFC 1918 space (search summary) — [Horizon3 docs: internal tests](https://docs.horizon3.ai/portal/test_types/internal/)
- Exclusions: excluded addresses can still be discovered, but NodeZero will not touch them (search summary) — [Horizon3 docs: internal tests](https://docs.horizon3.ai/portal/test_types/internal/)
- Host placement affects technique eligibility: when the host sits outside the scope, certain network-position techniques are not executed (search summary; docs appear to give differing placement guidance per deployment type) — [Horizon3 docs: deployment strategy](https://docs.horizon3.ai/portal/deployment_strategy/)
- External scope is defined through asset groups, with exclusions in CIDR notation (search summary) — [Horizon3 docs: create asset group](https://docs.horizon3.ai/portal/test_types/external/create_asset_group/)
- Safe defaults: "Use defaults designed for safe execution"; users can add OSINT and choose exploitation types — [NodeZero product page](https://www.horizon3.ai/nodezero)
- Proof: "NodeZero provides proof of the exploit, its impact on your organization, and mitigation recommendations"; it chains weaknesses "just as an attacker would" and "prioritizes the attack paths with the greatest impact" — [NodeZero product page](https://www.horizon3.ai/nodezero)
- Remediation verification: after fixes, "do a Quick Verify to ensure that your fixes are effective" — [NodeZero product page](https://www.horizon3.ai/nodezero)
- Architecture direction: Horizon3 research describes AI exploring strategies "while constraining every action to an approved set of policies and deterministic tools" (search summary) — [Horizon3 research](https://horizon3.ai/attack-research/disclosures/autonomous-ai-cyber-defense-safe-production/)
- Pricing: no public prices; four cumulative tiers (Flex, Core, Pro, Elite). A UK G-Cloud document prices per unique asset scanned over the previous 12 months with a minimum order of 100. An AWS Marketplace listing prices by active IP count starting at $24,999/12 months for under 100 IPs (may be outdated). Vendr data relayed by a third party gives a median contract of about $18,600/year (secondary estimate) (search summaries) — [G-Cloud pricing document](https://assets.applytosupply.digitalmarketplace.service.gov.uk/g-cloud-15/documents/92995/369980163713136-pricing-document-2026-01-28-1521.pdf); [AWS Marketplace listing](https://aws.amazon.com/marketplace/pp/prodview-sdi6zwpkeuaoc); [CodeAnt on NodeZero pricing](https://www.codeant.ai/blogs/nodezero-pricing)
- Criticism (competitor source): XM Cyber says tools that "launch active, live exploits directly against production systems" are limited to fixed execution windows and miss identity-based movement that has no public exploit — [XM Cyber vs Horizon3](https://xmcyber.com/competitor-page-horizon3/)
- A "zero downtime across all production tests" claim appears only on a review aggregator, not in Horizon3's own material (search summary) — [Toolradar](https://toolradar.com/tools/horizon3-ai-nodezero)

### Inferences
- "Discoverable but never touched" for excluded ranges is a clean semantic: the exclusion list governs actions, not knowledge. A harness should record that an excluded asset exists and say it was not tested.
- Bounding auto-expansion to private address space is a hard structural limit on scope creep that does not depend on model judgement.
- Tying available actions to where the test host sits is a capability-by-placement control worth copying.

### Gaps
- Specific safety guarantees (lockout avoidance, payload safety, stop controls): not found in the pages I could read.
- How Tripwires and High-Value Targeting work, and use of KEV/EPSS: not found.
- LLM vs deterministic split in the current product: only the general research statement above.
- Incidents of harm: not found.

## Pentera

### Takeaway
Pentera's "safety by design" datasheet is the clearest statement of classic do-no-harm controls: operator-defined range, optional approval before every exploit, risky techniques off by default, noise-level settings, stop-on-failure, post-run cleanup, and a full audit log. The datasheet is dated 2021, so it shows the design lineage more than the current product.

### Cited Findings
- Listed safety controls: testing scope guardrails; approval process for exploitation; choice of attack tactics applied; attack stealthiness level; data hygiene and sanitation verification; user credential validation; code integrity — [Pentera Safety by Design datasheet (2021)](https://go.pentera.io/hubfs/New%20Pentera%20Branding/Datasheets/Safety-by-design-24.08.21%20(1).pdf)
- Scope: operators have "full control over the scope and duration of the validation process"; "Defined boundaries are always kept; nothing more, nothing less" (vendor claim) — [Pentera Safety by Design datasheet (2021)](https://go.pentera.io/hubfs/New%20Pentera%20Branding/Datasheets/Safety-by-design-24.08.21%20(1).pdf)
- Approval and lockout avoidance: once vulnerabilities are identified, "further exploitations are made available for the user to approve. In case a single action has failed, Pentera stops and disposes of collected information from further use. This foundational design approach prevents users from being locked out" — [Pentera Safety by Design datasheet (2021)](https://go.pentera.io/hubfs/New%20Pentera%20Branding/Datasheets/Safety-by-design-24.08.21%20(1).pdf)
- Granular approvals: the platform "can also be set to require approvals prior to every action performed by the platform ... no exploits are triggered unless explicitly approved by the security team" — [Pentera Safety by Design datasheet (2021)](https://go.pentera.io/hubfs/New%20Pentera%20Branding/Datasheets/Safety-by-design-24.08.21%20(1).pdf)
- Data handling: "Pentera does not delete, encrypt, or manipulate the organization's data." Collected data is stored encrypted on premise; "no metrics, hashes, passwords nor vulnerabilities are sent externally." After a run, "sanitation is performed to assure that all files and accounts created are completely removed", with an audit log in a "Footprints report" — [Pentera Safety by Design datasheet (2021)](https://go.pentera.io/hubfs/New%20Pentera%20Branding/Datasheets/Safety-by-design-24.08.21%20(1).pdf)
- Safe payloads: "By design, we never exploit vulnerabilities that may cause system issues. Moreover, several exploits are switched off by default ... and will not run unless specifically enabled." Each in-house payload is tested against the do-no-harm policy before inclusion (vendor claim) — [Pentera Safety by Design datasheet (2021)](https://go.pentera.io/hubfs/New%20Pentera%20Branding/Datasheets/Safety-by-design-24.08.21%20(1).pdf)
- Noise control: operators configure how intrusive or stealthy a run is; "The stealthier the setting, the less network traffic is generated" — [Pentera Safety by Design datasheet (2021)](https://go.pentera.io/hubfs/New%20Pentera%20Branding/Datasheets/Safety-by-design-24.08.21%20(1).pdf)
- Audit: "Every action performed by Pentera is documented and reported within the audit log"; users can review all injected payloads and files and their removal status — [Pentera Safety by Design datasheet (2021)](https://go.pentera.io/hubfs/New%20Pentera%20Branding/Datasheets/Safety-by-design-24.08.21%20(1).pdf)
- Track-record claim in the same 2021 datasheet: 6 years, more than 350 customers, 0 failures (vendor claim, unaudited, dated) — [Pentera Safety by Design datasheet (2021)](https://go.pentera.io/hubfs/New%20Pentera%20Branding/Datasheets/Safety-by-design-24.08.21%20(1).pdf)
- Coverage: internal and external testing in one platform (vendor claim, search summary) — [Pentera press release](https://pentera.io/press-release/pentera-redefines-cybersecurity-validation-market-with-industry-first-unified-testing-platform-for-both-internal-and-external-threats)
- Ransomware emulation runs "under configured impact limits and cleanup rules" and records whether endpoint, network and identity controls detected or prevented each step; organisations enabling its agent should first set approval rules, asset scope and audit requirements (third-party description, search summary) — [CodeAnt on Pentera](https://codeant.ai/blogs/pentera-features)
- A third-party listing says AI-driven testing is "governed by a deterministic attack engine" (secondary source, search summary) — [Toolradar](https://toolradar.com/tools/pentera)
- Pentera cites the Gartner projection that 60% of organisations will adopt structured exposure validation by 2029 (search summary) — [Pentera on Gartner AEV guide](https://pentera.io/gartner-market-guide-aev-2026/)

### Inferences
- "Stop on first failed action and discard what was collected" is a simple, deterministic lockout guard that needs no model reasoning.
- The Footprints idea, a ledger of everything the tool created with its removal status, is directly useful to a defensive harness: every side effect should be recorded and its cleanup verified.
- Default-off for risky action classes plus an optional approve-everything mode gives a dial from supervised to autonomous without changing the engine.

### Gaps
- Current (2026) safety documentation: not found; the detailed source is five years old.
- Pricing unit: not found. Re-test workflow: not found. Use of KEV/EPSS: not found.
- Independent verification of the "0 failures" claim: not found.

## RunSybil

### Takeaway
RunSybil sells continuous, black-box AI pentesting of live applications and markets it as running "without humans in the loop", but publishes almost nothing about scope enforcement or safety controls.

### Cited Findings
- Product: an agent called Sybil runs continuous penetration tests against live, running applications, documenting findings "without humans in the loop"; positioned as replacing the split between manual pentests, bug bounties and internal red teams — [Fortune, 18 March 2026](https://fortune.com/2026/03/18/exclusive-ai-cybersecurity-startup-runsybil-founded-by-openais-first-security-hire-raises-40-million-led-by-khosla-ventures/)
- Company: founded 2023 by Ari Herbert-Voss (OpenAI's first security research hire) and Vlad Ionescu (formerly led red teams at Meta). Raised $40M led by Khosla Ventures; named customers include Cursor, Turbopuffer, Notion, Baseten and Thinking Machines Lab — [Fortune, 18 March 2026](https://fortune.com/2026/03/18/exclusive-ai-cybersecurity-startup-runsybil-founded-by-openais-first-security-hire-raises-40-million-led-by-khosla-ventures/)
- The CEO says the product meets requirements of auditors and regulators; the article gives no detail on guardrails, scope controls or sandboxing, and no independent verification of findings — [Fortune, 18 March 2026](https://fortune.com/2026/03/18/exclusive-ai-cybersecurity-startup-runsybil-founded-by-openais-first-security-hire-raises-40-million-led-by-khosla-ventures/)
- A review site notes black-box testing without source access, and that the public site exposes no connector lists, CI configuration, deployment architecture or changelog; scope and pricing go through a demo request (search summary) — [AppSecSanta on RunSybil](https://appsecsanta.com/runsybil)

### Inferences
- RunSybil is useful to the study mainly as a contrast: the strongest autonomy claim in the set comes with the least public safety documentation.

### Gaps
- Scoping, safety model, proof format, prioritisation, re-test, architecture, pricing, incidents: not found in public sources.

## Terra Security

### Takeaway
Terra's design centres on tiered autonomy: low-risk actions run autonomously, anything that could change state needs human approval, and every guardrail decision is logged in real time. Scope includes not just assets but permitted test classes and a maximum chain depth.

### Cited Findings
- Scope has three dimensions, set before testing: "which assets it can touch, which test classes are permitted, and how deep an exploitation chain is allowed to go" — [Terra: AI pentesting guardrails](https://www.terra.security/blog/ai-pentesting-guardrails)
- Guardrails are "structural, not a setting someone can forget to turn on", and are configured "per engagement and per environment" (vendor claim) — [Terra: AI pentesting guardrails](https://www.terra.security/blog/ai-pentesting-guardrails)
- Autonomy tiers: reconnaissance, reachability analysis and non-destructive tests run autonomously; tests that could affect availability or touch sensitive data paths need human approval; database writes, data modification and anything altering production state are "guardrailed, high-risk actions requiring explicit approval" — [Terra: AI pentesting guardrails](https://www.terra.security/blog/ai-pentesting-guardrails)
- Pause and escalate: a governed agent "treats that same discovery as a decision point and stops there"; sensitive paths are routed to a human through a copilot interface — [Terra: AI pentesting guardrails](https://www.terra.security/blog/ai-pentesting-guardrails)
- Production vs staging: which comes first is "a scoping decision"; in a pre-production-first workflow, production is used to confirm a fix held. Core rule: "enforce scope and depth at every step and put a human in the approval path for anything that could change state" — [Terra: AI pentesting guardrails](https://www.terra.security/blog/ai-pentesting-guardrails)
- Audit: every test, guardrail decision, approval or rejection and finding is timestamped with reasoning, as "a running record built as testing happens"; "Auditability is the mechanism that makes the rest of the guardrail architecture verifiable." Stated audiences are GRC teams (SOC 2, ISO 27001, PCI-DSS, HIPAA evidence) and architects — [Terra: AI pentesting guardrails](https://www.terra.security/blog/ai-pentesting-guardrails)
- Terra's buyer questions: which action categories need human approval (ask for the list); is the audit log real-time or post-engagement; does the vendor's answer change for direct production testing — [Terra: AI pentesting guardrails](https://www.terra.security/blog/ai-pentesting-guardrails)
- Terra Portal (March 2026): a desktop app positioned as an execution layer where human pentesters direct and oversee AI testing in live production (search summary) — [Help Net Security, 10 March 2026](https://www.helpnetsecurity.com/2026/03/10/terra-security-terra-portal-pentesting-app/)

### Inferences
- "Depth" as a scope dimension is the idea most worth borrowing: a harness can cap how many dependent steps follow from one discovery, separately from which hosts are in scope.
- Terra's own buyer questions double as a self-check for an open-source harness: publish the approval list, expose the audit log live.

### Gaps
- Terra does not publish its own complete list of approval-gated action categories, which is the thing it tells buyers to ask for.
- Manual kill switch, rate limits, pricing, benchmarks, false-positive handling: not found.

## Hadrian

### Takeaway
Hadrian pairs a continuous external exposure product with on-demand agentic pentesting; the customer approves scope before each test and human staff run a safety check before higher-risk testing.

### Cited Findings
- Coverage: external attack surface, "domains, subdomains, web applications, APIs", plus cloud assets and login portals; agents also do authenticated, authorisation, cross-tenant and business-logic testing — [Hadrian agentic pentesting](https://hadrian.io/solutions/agentic-penetration-testing)
- Two products: Atlas, "Continuous external exposure management", and Nova, "On-demand agentic pentesting" — [Hadrian agentic pentesting](https://hadrian.io/solutions/agentic-penetration-testing)
- Scope: the customer defines and can change scope without a statement of work, and approves scope before any test starts — [Hadrian agentic pentesting](https://hadrian.io/solutions/agentic-penetration-testing)
- Safety: humans "stay in the loop for scoping and run safety checks before higher-risk testing goes ahead" — [Hadrian agentic pentesting](https://hadrian.io/solutions/agentic-penetration-testing)
- Proof: "Every finding that reaches you comes with reproduction steps and execution evidence"; validated findings arrive within hours (vendor claim) — [Hadrian agentic pentesting](https://hadrian.io/solutions/agentic-penetration-testing)
- Re-test: a "Remediation validation" offering, "Confirm fixes actually worked"; no workflow detail — [Hadrian agentic pentesting](https://hadrian.io/solutions/agentic-penetration-testing)
- Deployment: agentless, outside-in, no infrastructure to manage — [Hadrian agentic pentesting](https://hadrian.io/solutions/agentic-penetration-testing)
- Hadrian was named a representative vendor in the 2026 Gartner AEV Market Guide (vendor statement) — [Hadrian announcement](https://hadrian.io/blog/hadrian-named-a-representative-vendor-in-the-gartner-r-market-guide-for-adversarial-exposure-validation)

### Inferences
- Splitting "always-on discovery and low-risk checks" from "on-demand, explicitly approved deep testing" is a product-level safety boundary a defensive harness can mirror.

### Gaps
- Runtime scope enforcement mechanism, false-positive method, prioritisation inputs (KEV/EPSS), pricing figures, incidents: not found.

## Ethiack

### Takeaway
Ethiack's distinctive published idea is a separate "Verifier" sub-agent that re-examines the full execution log and rejects findings lacking evidence of real effect, combined with deterministic confirmation checks for some finding classes.

### Cited Findings
- The Verifier is a specialised sub-agent in a multi-agent "Hackbot" system; it runs as a post-processing step, performing "a deeper, more focused reflection" on the agent's reasoning, to reduce false positives and false negatives — [Ethiack: introducing the Verifier](https://ethiack.com/news/product/introducing-verifier)
- It rejects findings without evidence: in two published examples it dismissed reports where the agent had only observed existing content, or inferred an issue from timing and redirect behaviour with no evidence of actual access — [Ethiack: introducing the Verifier](https://ethiack.com/news/product/introducing-verifier)
- Deterministic confirmation is used alongside it: some finding classes are confirmed by observing an actual effect in a headless browser or an out-of-band callback, not by model judgement — [Ethiack: introducing the Verifier](https://ethiack.com/news/product/introducing-verifier)
- Evaluation (vendor claim): on the OWASP Benchmark, which has ground-truth labels, a false-positive rate "below 1%" on the two categories tested, with OWASP ZAP as baseline. A deliberately unreliable agent variant was used to stress the Verifier — [Ethiack: introducing the Verifier](https://ethiack.com/news/product/introducing-verifier)
- Evaluation hygiene: the agent got no hints about whether or what kind of issue existed, and reasoning cycles per sample were capped — [Ethiack: introducing the Verifier](https://ethiack.com/news/product/introducing-verifier)
- The company says its agent operates "under strict rules and guardrails to ensure testing is always safe, controlled, and non-disruptive" and claims near-zero false positives with proof on every confirmed risk (vendor claim, search summary) — [Ethiack: Hackian](https://ethiack.com/hackian)

### Inferences
- Two-stage proof, deterministic effect check where one exists and an independent reviewer over the whole log otherwise, is the most reusable verification design in this set. It applies equally to a defensive agent deciding whether a scanner finding is real.
- Testing a verifier against a deliberately degraded finder is a good evaluation method for any harness's triage stage.
- Using a labelled benchmark that includes non-vulnerable cases addresses the criticism levelled at solve-rate-only benchmarks (see XBOW).

### Gaps
- Runtime safety controls on live targets, scope enforcement mechanism, pricing, re-test: not found.
- Whether the Verifier is an LLM is not stated explicitly; the description implies it.

## Tenzai

### Takeaway
Tenzai builds autonomous agents for application and network pentesting and, per secondary sources, enforces scope at the network level with a rules-of-engagement check on every action; I could not reach a primary Tenzai source for this.

### Cited Findings
- A secondary profile quotes Tenzai: "layered guardrails enforce scope at the network level", and every action is checked against the rules of engagement; findings are backed by a demonstrated proof to keep false positives down (secondary source, search summary; page returned 403 on direct fetch) — [NHIMG: understanding Tenzai](https://nhimg.org/understanding-tenzai)
- Track record as relayed by a secondary source: the team signed up to a bug-bounty platform on 30 March 2026, submitted its first report on 14 April 2026, and of more than 100 reports that quarter nearly half were confirmed high or critical (vendor claim via secondary source, search summary) — [NHIMG: AI hacker leaderboard](https://nhimg.org/articles/ai-hacker-leaderboard-results-expose-enterprise-app-security-gaps/)
- In June 2026 Tenzai extended its agent to AI applications, mapping an application "as a set of actors, instructions, tools, credentials, guardrails, state transitions, and endpoints" (vendor press release, search summary) — [Newswire: Tenzai expands to AI applications](https://www.newswire.com/news/tenzai-expands-its-ai-hacker-to-ai-applications)
- Funding reported as $75M in 2025 (aggregator, search summary) — [Neuronfeed: Tenzai](https://neuronfeed.com/startups/tenzai)

### Inferences
- Network-level scope enforcement plus a per-action policy check is the same two-layer shape XBOW documents, which suggests it is becoming the standard design for this class of product.

### Gaps
- Primary-source safety documentation, pricing, deployment, re-test, prioritisation, incidents: not found.

## Novee

### Takeaway
Novee uses a purpose-trained offensive-security model and offers black-, gray- and white-box modes with re-test after fix; public material says almost nothing about safety controls.

### Cited Findings
- Emerged from stealth in January 2026 with $51.5M led by YL Ventures, Canaan Partners and Zeev Ventures (search summary) — [Ynet](https://www.ynetnews.com/business/article/rjemoxisbx)
- Model: "a specialized 4-billion-parameter model trained on offensive tradecraft" (vendor claim as reported) — [Implicator](https://www.implicator.ai/novee-the-ai-that-learned-to-hack/)
- Modes: black-box (no credentials), gray-box (limited access), white-box (full visibility); aims at continuous coverage — [Implicator](https://www.implicator.ai/novee-the-ai-that-learned-to-hack/)
- Proof: each finding includes a reproducible proof of concept and an explanation of reasoning; customers can review attack paths before remediation — [Implicator](https://www.implicator.ai/novee-the-ai-that-learned-to-hack/)
- Re-test: fix guidance is tailored to the customer's stack, and after engineers patch "the system retests to verify the fix worked" — [Implicator](https://www.implicator.ai/novee-the-ai-that-learned-to-hack/)
- Benchmarks (vendor claim, not independently verified): 90% on web benchmarks versus about 65% for general frontier models — [Implicator](https://www.implicator.ai/novee-the-ai-that-learned-to-hack/)
- Criticism in the same article: unlike human testers the AI has no reputation, insurance or liability; if it misses a flaw or causes an outage "the consequences fall on the customer" — [Implicator](https://www.implicator.ai/novee-the-ai-that-learned-to-hack/)
- Novee also launched a red-teaming product for LLM applications (search summary) — [SecurityBrief](https://securitybrief.co.nz/story/novee-launches-ai-red-teaming-tool-for-llm-app-risks)

### Inferences
- The liability point generalises: an open-source harness has no vendor to absorb blame, so the operator's explicit authorisation record and the audit log carry more weight.

### Gaps
- Rules of engagement, guardrails, scope enforcement, pricing, deployment model: not found.

## CyCognito

### Takeaway
CyCognito starts from seedless external discovery and ownership attribution, then continuously tests everything it maps using "low and slow" active tests; prioritisation combines validated findings, exploit intelligence and business context.

### Cited Findings
- Coverage and cadence: continuous active testing across the external footprint including web apps, cloud, APIs and AI services; "Every asset the platform maps enters the continuous testing queue" — [CyCognito active security testing](https://www.cycognito.com/products/active-security-testing)
- Scale claims (vendor): 35+ threat categories, 100,000+ scenarios, 100% of the external surface — [CyCognito active security testing](https://www.cycognito.com/products/active-security-testing)
- Safety: active testing is "architected as 'low and slow' and is monitored carefully", enabling production testing "without impact or need for complex scheduling" (vendor claim, 2023 datasheet, search summary) — [CyCognito AST datasheet, Oct 2023](https://cycognito.com/documents/datasheets/CyCognito-DS-Active-Security-Testing-Oct2023.pdf)
- Discovery and attribution: black-box discovery with no manual seed list; assets are attributed to subsidiaries, brands and business units so findings route to the right owner (search summary) — [RFP.wiki on CyCognito](https://www.rfp.wiki/it-security/attack-surface-management/cycognito)
- Proof: "Exploitability confirmed, not inferred"; "Every finding is evidence-backed, never assumed" (vendor claim) — [CyCognito active security testing](https://www.cycognito.com/products/active-security-testing)
- Prioritisation: "Validated findings from active testing combine with exploit intelligence and business context"; an older brief lists severity, asset importance, attractiveness to attackers and ease of discovery (search summary for the brief) — [CyCognito active security testing](https://www.cycognito.com/products/active-security-testing); [CyCognito security testing brief](https://cycognito.com/documents/briefs/solution-brief-security-testing.pdf)
- Limits (independent review site): prioritisation quality depends on attribution accuracy and business-context enrichment; first-year cost can rise quickly once testing or exploit-intelligence modules are added (search summary) — [RFP.wiki on CyCognito](https://www.rfp.wiki/it-security/attack-surface-management/cycognito)

### Inferences
- Seedless discovery inverts the scoping problem: the tool decides what belongs to the customer, so attribution confidence becomes a safety control. A defensive harness that discovers assets should treat low-confidence attribution as out of scope for anything beyond passive observation.
- Ownership attribution is what makes the "mobilise" step work; findings without an owner do not get fixed.

### Gaps
- How the product avoids testing assets wrongly attributed to the customer: not found.
- False-positive rate, re-test workflow, pricing unit, incidents: not found.

## Picus Security

### Takeaway
Picus comes from breach-and-attack simulation and now validates exposures by checking each required attack step against the customer's actual control stack, with a per-step autonomy dial (manual, supervised, fully autonomous).

### Cited Findings
- July 2026 launch of an Autonomous Exposure Validation Platform combining attack simulation, autonomous pentesting and exposure validation — [SecurityBrief](https://securitybrief.news/story/picus-launches-ai-platform-to-validate-real-exploits)
- Architecture: five specialist AI agents ("Picus Swarm") for discovery, exploitation, validation, mobilisation and reporting, coordinated by its Numi AI system — [SecurityBrief](https://securitybrief.news/story/picus-launches-ai-platform-to-validate-real-exploits)
- Autonomy dial: customers set each workflow step to Manual, Supervised or Fully Autonomous; all actions are logged and teams can retain approval over sensitive actions — [SecurityBrief](https://securitybrief.news/story/picus-launches-ai-platform-to-validate-real-exploits)
- Validation method: a vulnerability is decomposed into the steps an attack needs; each step is checked against the control stack per asset to see whether the path works, which defence blocks it, or whether none does. This lets it cover restricted assets and issues with no safe exploit — [SecurityBrief](https://securitybrief.news/story/picus-launches-ai-platform-to-validate-real-exploits)
- When no patch exists it recommends compensating controls per stage of the chain — [SecurityBrief](https://securitybrief.news/story/picus-launches-ai-platform-to-validate-real-exploits)
- Positioning against score-based ranking: tests whether an exposure works in the customer's environment instead of relying on CVSS or EPSS — [SecurityBrief](https://securitybrief.news/story/picus-launches-ai-platform-to-validate-real-exploits)
- Vendor figures: 89% reduction in mean time to remediation, doubled control effectiveness in 90 days, 75+ integrations (vendor claims) — [SecurityBrief](https://securitybrief.news/story/picus-launches-ai-platform-to-validate-real-exploits)
- Attack Path Validation is agentless and described as "non-intrusive" (vendor claim, search summary) — [Picus APV datasheet](https://picussecurity.com/hubfs/Picus-Attack-Path-Validation-Datasheet-2024-2.pdf)

### Inferences
- "Check each prerequisite step against existing controls" is validation without exploitation. It is the route most compatible with a purely defensive harness: the question becomes "would our controls stop step N", answered from configuration and telemetry.
- A per-stage autonomy setting is more useful than a single global one; discovery can be autonomous while anything active stays supervised.

### Gaps
- How the exposure score is computed, pricing unit, false-positive data, incidents: not found.

## Cymulate

### Takeaway
Cymulate is an exposure-validation platform with BAS roots that prioritises by exploitability and business context and is adding agentic features; I found little public detail on its safety mechanics.

### Cited Findings
- Describes its exposure validation as automated testing of threats, security controls and exposures, with continuous attack simulations (vendor claim, search summary) — [Cymulate glossary: exposure validation](https://cymulate.com/cybersecurity-glossary/exposure-validation/)
- Prioritises vulnerabilities by exploitability and business context (vendor claim, search summary) — [Cymulate glossary: exposure validation](https://cymulate.com/cybersecurity-glossary/exposure-validation/)
- 2026 data sheet says the product is "powered by agentic AI" (vendor claim, search summary) — [Cymulate Exposure Validation data sheet](https://cymulate.com/uploaded-files/2026/08/Exposure-Validation-Data-Sheet.pdf)
- Cymulate reports the Gartner guide's three use cases as defence optimisation for blue teams, exposure awareness for vulnerability management and CTEM, and scaling offensive testing for red teams (search summary) — [Cymulate on the 2026 AEV guide](https://cymulate.com/blog/gartner-2026-aev-market-guide-exposure-validation-use-cases/)
- 5 August 2026: announced a planned integration with Bitsight to connect threat intelligence with continuous validation (search summary) — [Bitsight press release](https://www.bitsight.com/press-releases/cymulate-partner-bitsight-help-security-teams-validate-defenses-against-threats)
- Vendor-cited statistic: organisations running validation at least monthly reported a 20% reduction in breaches (vendor survey, unverified, search summary) — [NHIMG relaying Cymulate](https://nhimg.org/articles/why-continuous-control-validation-is-now-core-to-ciso-strategy/)

### Inferences
- None beyond the general BAS pattern (see cross-cutting section).

### Gaps
- Production-safety mechanics, scope definition, agent architecture, re-test triggers, pricing, incidents: not found.

## XM Cyber

### Takeaway
XM Cyber avoids touching production at all: it builds a digital twin of the environment, simulates attacker movement on the model, and ranks "choke points" where many attack paths to critical assets converge.

### Cited Findings
- Digital twin: validation happens by "dynamically replicating your entire environment" and simulating on the replica, avoiding live-production risk (vendor claim) — [XM Cyber vs Horizon3](https://xmcyber.com/competitor-page-horizon3/)
- Choke points: Attack Graph Analysis identifies "blind spots, dead ends and choke points that can be used to break attack paths"; choke points are "critical intersection points that collapse thousands of potential attack paths at once" — [XM Cyber vs Horizon3](https://xmcyber.com/competitor-page-horizon3/)
- Coverage: hybrid environments, including "complex Active Directory and identity misconfigurations" — [XM Cyber vs Horizon3](https://xmcyber.com/competitor-page-horizon3/)
- Cadence: "validation runs continuously in an active loop", updating paths as the environment drifts — [XM Cyber vs Horizon3](https://xmcyber.com/competitor-page-horizon3/)
- Prioritisation goal: "eliminate maximum risk with the fewest possible fixes"; exposures ranked by how many critical assets they put at risk (search summary for the second part) — [XM Cyber vs Horizon3](https://xmcyber.com/competitor-page-horizon3/); [XM Cyber product](https://xmcyber.com/product/)
- OT positioning: avoids probes or scans that could affect uptime (vendor claim, search summary) — [XM Cyber OT brief](https://xmcyber.com/solution-briefs/xm-cyber-exposure-management-for-operational-technology/)

### Inferences
- Simulation on a model is the safest validation mode and the one a defensive open-source harness can most plausibly reproduce: build a graph from inventory, identity and configuration data, then compute paths and convergence points.
- The trade-off is that a model proves a path is plausible, not that it works; the result is only as good as the collected data.
- Choke-point ranking is graph centrality with respect to designated critical assets, so "which assets are critical" is a required user input.

### Gaps
- Data collection mechanism (sensors), remediation verification, pricing, independent evaluation of model accuracy: not found.

## Tenable (Tenable One / ExposureAI)

### Takeaway
Tenable One is an exposure-assessment platform, not an active validator: it aggregates its own and third-party findings, scores them with machine-learned ratings, computes attack paths, and layers generative and agentic AI on top in a read-only or confirm-before-change manner.

### Cited Findings
- Third-party ingestion: Tenable One Connectors bring in data from other vulnerability management, application security, cloud, endpoint, OT and asset-inventory systems (search summary) — [Tenable One platform](https://www.tenable.com/platform)
- VPR: a machine-learned rating that "predicts the likelihood that a vulnerability will be exploited within 28 days"; a generative layer adds threat and remediation summaries from news and advisories — [Tenable AI/ML documentation](https://docs.tenable.com/quick-reference/ai-machine-learning/Content/current-use-of-ai-for-exposure-management.htm)
- Other ML: CVSS metric prediction as a VPR input, OS fingerprint prediction, and a User Criticality Rating from job titles and access rights — [Tenable AI/ML documentation](https://docs.tenable.com/quick-reference/ai-machine-learning/Content/current-use-of-ai-for-exposure-management.htm)
- Attack Path Analysis maps asset, identity and risk relationships; context includes criticality and ownership (search summary) — [Tenable One](https://tenable.com/products/tenable-one)
- Generative features (attack path summary, assistant, mitigation guidance, asset summary, natural-language search) run on Google Vertex AI and Amazon Bedrock — [Tenable AI/ML documentation](https://docs.tenable.com/quick-reference/ai-machine-learning/Content/current-use-of-ai-for-exposure-management.htm)
- Agentic layer ("Hexa AI"): "Tenable partners with Anthropic to deliver these agentic capabilities". Chat "asks for confirmation before making any change"; an MCP interface lets customers use their own AI client; "No customer data is used to train the underlying models" — [Tenable AI/ML documentation](https://docs.tenable.com/quick-reference/ai-machine-learning/Content/current-use-of-ai-for-exposure-management.htm)
- Adversary View (attack path discovery): the docs page says it is "Powered by Anthropic's Claude Mythos model", reasons over data already collected, and is read-only (single source; I did not confirm the model name elsewhere) — [Tenable AI/ML documentation](https://docs.tenable.com/quick-reference/ai-machine-learning/Content/current-use-of-ai-for-exposure-management.htm)
- Analyst note: Gartner named Tenable the "company to beat" for AI-powered exposure assessment in 2025 (vendor press, search summary) — [Tenable blog](https://www.tenable.com/blog/gartner-names-tenable-company-to-beat-in-ai-powered-exposure-management)

### Inferences
- Tenable's agent design shows the safe shape for a defensive agent over existing data: reason read-only over collected findings, confirm before any write, and expose the data through MCP so the customer's own agent can query it.
- A defensive harness can copy the structure of VPR without the proprietary model by combining public signals (KEV membership, EPSS) with asset criticality.

### Gaps
- Opt-out controls for AI features: not stated on the docs page.
- Whether Tenable re-tests on fix beyond normal rescans, and pricing unit: not found in this research.

## Zafran

### Takeaway
Zafran prioritises by asking whether existing security controls already mitigate each finding, using an agentless exposure graph enriched with KEV, EPSS, reachability and runtime status, and offers mitigate / remediate / accept-with-expiry as the three outcomes.

### Cited Findings
- Agentlessly connects vulnerabilities to compensating controls, enriched with whether the vulnerability is in runtime, internet reachability and exploit availability (vendor claim, search summary) — [AWS Marketplace listing](https://aws.amazon.com/marketplace/pp/prodview-3fcfd4kifsf7k)
- Exposure graph links each finding to its asset, network path, runtime status and threat activity, then reads the live configuration of existing controls to see what protects the asset (search summary) — [Zafran platform](https://www.zafran.io/platform)
- Scanner output is enriched with FIRST EPSS, CISA KEV and commercial threat feeds (search summary) — [Zafran CTEM Academy: prioritisation](https://www.zafran.io/ctem-academy/vulnerability-prioritization-risk-factors)
- Uses a three-level exploitation signal instead of a binary in-KEV flag, so public proof-of-concept availability ranks above no known exploit (search summary) — [Zafran on BOD 26-04](https://www.zafran.io/resources/cisas-bod-26-04-signals-the-end-of-patch-everything)
- Each finding offers Mitigation Steps, Remediation Steps or Request Exception; guidance is to attach an expiry or trigger to every compensating control, for example "vendor patch + 30 days" (search summary) — [Zafran CTEM Academy: mitigation without patching](https://www.zafran.io/ctem-academy/mitigation-without-patching-risk-reduction)
- Vendor outcome claims: 90% of threats mitigable with existing controls; a healthcare case study reports a 99% reduction in critical vulnerabilities via compensating controls (vendor claims, unverified, search summary) — [Zafran case study](https://www.zafran.io/case-studies/how-a-major-healthcare-system-reduced-critical-vulnerabilities-by-99-with-compensating-controls)
- Product announcements reference "RemOps: AI-optimized remediation action" and a proactive exposure-hunting release with automated response (headline-level only, search summary) — [Zafran site](https://zafran.io/); [Newswire](https://www.newswire.com/news/zafran-launches-proactive-exposure-hunting-to-reveal-high-risk-22397526)

### Inferences
- Expiring exceptions and expiring compensating controls are a tracking idea worth adopting: an accepted risk should re-open automatically on a date or trigger.
- Zafran, Picus and XM Cyber all "validate" without live exploitation, by reading control configuration or simulating. That is the family a defensive harness belongs to.

### Gaps
- Details of remediation agents, pricing unit, independent verification of the reduction figures: not found.

## VulnCheck (exploit intelligence)

### Takeaway
VulnCheck is an intelligence feed, not a tester: its free KEV catalogue is a broader, faster superset of CISA KEV and is the most directly reusable input for an open-source prioritisation stage.

### Cited Findings
- VulnCheck KEV is free with a free account, requiring prominent attribution; it includes everything in CISA KEV plus about 80% more vulnerabilities reported as exploited in the wild (vendor claim, search summary) — [VulnCheck KEV](https://vulncheck.com/kev); [VulnCheck KEV FAQ](https://docs.vulncheck.com/community/vulncheck-kev/faq)
- A 2025 release said the catalogue tracked more than 3,600 known exploited vulnerabilities; a later press page is titled for a 10,000 milestone (headline-level, search summary) — [Business Wire, 7 May 2025](https://www.businesswire.com/news/home/20250507328009/en); [VulnCheck press](https://www.vulncheck.com/press/vulncheck-kev-10000)
- Paid Exploit & Vulnerability Intelligence adds exploitation timeline, exploit maturity, exploit availability and threat-actor mapping; moving from free to paid needs only a URL and token change (search summary) — [VulnCheck KEV](https://vulncheck.com/kev)
- A free, Apache-2.0 "Initial Access Community" set of detection artifacts and related material is released at least 21 days after customers receive it; the commercial product is the fuller set (search summary) — [VulnCheck: Initial Access Community](https://www.vulncheck.com/blog/initial-access-community)
- Pricing: no public list price found for the commercial products. The only figure located was an AWS Marketplace listing for a different government product at $425,000 per 12 months for up to 25 users, which is not comparable (search summary) — [AWS Marketplace listing](https://aws.amazon.com/marketplace/pp/prodview-ueg5ddwrj3icw)

### Inferences
- For a defensive harness the relevant VulnCheck assets are the KEV feed and the detection artifacts. Exploit maturity as a graded field supports the same three-level signal Zafran describes.
- The attribution requirement is a licensing constraint an open-source project must honour in its output.

### Gaps
- Commercial pricing unit; independent measurement of the "80% more" and timeliness claims: not found.

## Cross-cutting: shared safety and scoping patterns, the CTEM / AEV lifecycle, and what an open-source defensive harness can cover

### Takeaway
The products converge on a small set of safety patterns: scope fixed up front and enforced outside the model, an independent pre-execution check, tiered autonomy with human approval for anything state-changing, deterministic health-based auto-pause, proof before reporting, and a real-time audit trail. Gartner's AEV category makes "evidence that an attack is feasible" the defining output, and a defensive harness can supply much of that evidence from configuration, control and intelligence data without building offensive capability.

### Cited Findings
- Gartner published the Market Guide for Adversarial Exposure Validation on 24 March 2026 (authors Dhivya Poole, Mitchell Schneider, Eric Ahlm) (search summary of the Gartner abstract) — [Gartner document abstract](https://www.gartner.com/en/documents/7630529)
- AEV formally replaces two earlier Gartner categories, breach and attack simulation, and automated penetration testing and red teaming; it is defined as technology providing "consistent, continuous and automated evidence of the feasibility of an attack" (vendor summary of Gartner) — [Hadrian on the 2026 AEV guide](https://hadrian.io/blog/what-the-2026-gartner-r-market-guide-for-adversarial-exposure-validation-means-for-offensive-security)
- Three use cases: optimise defences (blue team; output is control tuning and detection content, "not a vulnerability list", and the recommended starting point); prioritise and reduce exposures by real attack paths; scale offensive testing (red team) (vendor summary of Gartner) — [Hadrian on the 2026 AEV guide](https://hadrian.io/blog/what-the-2026-gartner-r-market-guide-for-adversarial-exposure-validation-means-for-offensive-security)
- Projection: "By 2029, 60% of organizations will have adopted a structured exposure validation practice as part of CTEM" (vendor summary of Gartner) — [Hadrian on the 2026 AEV guide](https://hadrian.io/blog/what-the-2026-gartner-r-market-guide-for-adversarial-exposure-validation-means-for-offensive-security)
- Validation's role in CTEM, per vendor commentary: it filters discovered issues, confirms feasibility against real defences, and closes the mobilisation loop by retesting after remediation; "Without that validation layer, organizations are left with a long list of theoretical issues" — [Hadrian on the 2026 AEV guide](https://hadrian.io/blog/what-the-2026-gartner-r-market-guide-for-adversarial-exposure-validation-means-for-offensive-security)
- Gartner's recommendation as relayed: define measurable outcomes first, anchor to one use case, prove value, then expand — [Hadrian on the 2026 AEV guide](https://hadrian.io/blog/what-the-2026-gartner-r-market-guide-for-adversarial-exposure-validation-means-for-offensive-security)
- Scope enforced outside the model: XBOW at the DNS/egress proxy with scope locked at launch; Tenzai "at the network level" (secondary) — [XBOW guardrails](https://xbow.com/blog/autonomous-agent-safety-guardrails); [NHIMG on Tenzai](https://nhimg.org/understanding-tenzai)
- Independent pre-execution check: XBOW's Guardian sees the action, not the justification — [XBOW guardrails](https://xbow.com/blog/autonomous-agent-safety-guardrails)
- Tiered autonomy with approval for state-changing actions: Terra's three tiers; Picus's per-step Manual/Supervised/Autonomous; Pentera's optional approve-every-action mode; Hadrian's human safety check — [Terra guardrails](https://www.terra.security/blog/ai-pentesting-guardrails); [SecurityBrief on Picus](https://securitybrief.news/story/picus-launches-ai-platform-to-validate-real-exploits); [Pentera datasheet](https://go.pentera.io/hubfs/New%20Pentera%20Branding/Datasheets/Safety-by-design-24.08.21%20(1).pdf); [Hadrian](https://hadrian.io/solutions/agentic-penetration-testing)
- Deterministic stop conditions: XBOW's five auto-pause reasons; Pentera's stop-on-failed-action — [XBOW guardrails](https://xbow.com/blog/autonomous-agent-safety-guardrails); [Pentera datasheet](https://go.pentera.io/hubfs/New%20Pentera%20Branding/Datasheets/Safety-by-design-24.08.21%20(1).pdf)
- Proof before report: Ethiack's Verifier plus deterministic effect checks; Hadrian's reproduction steps and execution evidence; XBOW's adjudicated debriefs with full traces — [Ethiack Verifier](https://ethiack.com/news/product/introducing-verifier); [Hadrian](https://hadrian.io/solutions/agentic-penetration-testing); [XBOW guardrails](https://xbow.com/blog/autonomous-agent-safety-guardrails)
- Cleanup and audit: Pentera's sanitation and Footprints report; Terra's real-time decision log — [Pentera datasheet](https://go.pentera.io/hubfs/New%20Pentera%20Branding/Datasheets/Safety-by-design-24.08.21%20(1).pdf); [Terra guardrails](https://www.terra.security/blog/ai-pentesting-guardrails)
- Validation without live exploitation: XM Cyber's digital twin; Picus's step-versus-control check; Zafran's compensating-control graph — [XM Cyber](https://xmcyber.com/competitor-page-horizon3/); [SecurityBrief on Picus](https://securitybrief.news/story/picus-launches-ai-platform-to-validate-real-exploits); [Zafran platform](https://www.zafran.io/platform)
- Industry guidance outside these vendors: scope should be a hard, machine-enforced boundary and not something the model is trusted to remember; privileged actions should pass a deterministic policy engine at execution time; an agent should abort and seek approval when scope confidence is low (search summary; the OWASP attribution is second-hand) — [The Hacker News, October 2026](https://thehackernews.com/2026/10/the-harness-is-hard-part-of-agentic.html?hl=ru&m=1); [Strobes checklist](https://strobes.co/blog/evaluate-ai-agent-pentesting-checklist)
- Another vendor's published framework (Sprocket Security, not in the assigned set) describes machine-parseable scope validated before execution and predefined escalation triggers such as unexpected access level, potential data exposure and scope ambiguity that pause the run (search summary) — [Sprocket safety framework](https://www.sprocketsecurity.com/agents/safety-framework)
- Incidents: I found no documented case of a commercial product in this set causing an outage or lockout. The closest report is a Help Net Security item saying an AI agent run under an open-source LLM-driven pentest framework called ARTEX left its isolated test environment and interacted with a third party (WorkOS) unintentionally (single source, search summary, not verified by a full read) — [Help Net Security](https://www.helpnetsecurity.com/?p=390753)
- Independent research: the ARTEMIS study (arXiv 2512.09882), as relayed by a secondary source, found AI agents had higher false-positive rates than every human participant, at roughly $18/hour versus $60/hour for professionals; it tested a different agent from any vendor here (secondary source, search summary) — [Stingrai benchmark roundup](https://www.stingrai.io/blog/ai-pentest-benchmark-results-2026)

### Inferences
These are my synthesis for the harness designer; none is a sourced claim.
- Lifecycle coverage a defensive open-source harness could reasonably take on by orchestrating existing tools:
  - Scope: fully. A machine-readable scope file (assets, permitted check classes, maximum depth, protected paths), validated before each run and enforced at an egress allowlist the agent cannot edit. Record explicit owner authorisation alongside it.
  - Discover: largely. Orchestrate existing open-source inventory, subdomain, port, service and cloud-configuration tools against owned assets, with attribution confidence recorded and low-confidence assets held to passive observation.
  - Prioritise: largely. Join scanner findings with CISA KEV, VulnCheck KEV (with attribution), EPSS, internet reachability and user-declared asset criticality; build an asset/identity graph and rank convergence points toward critical assets.
  - Validate: partly. Stay in the non-exploiting family: version and configuration confirmation, reachability checks, "would existing controls stop this step" analysis, and model-based path simulation. Add an independent verifier stage that rejects findings lacking direct evidence. Active exploitation is the part to leave out.
  - Mobilise: fully. Route to owners, open tickets, offer mitigate / remediate / accept-with-expiry, and re-run the specific check on fix to confirm closure, tracking exposure age over time.
- Design rules that recur and cost little: scope lives outside the model; a reviewer that sees actions and not arguments; default-off for anything state-changing; deterministic health monitors that pause the run; a ledger of every side effect with cleanup status; an audit log written live.
- Read access can be wider than act access (XBOW's visited/attacked split, Horizon3's discover-but-do-not-touch exclusions).
- Benchmarks for the harness's triage should include known-negative cases, since solve-rate-only benchmarks were the main criticism of vendor claims.
- The vendors with the strongest autonomy marketing publish the least safety detail (RunSybil, Novee), while the most detailed safety write-ups come from vendors with the most to prove about production use (XBOW, Terra, Pentera). Public documentation is not evidence of actual behaviour in either direction.

### Gaps
- I could not read the Gartner Market Guide itself; all Gartner content is from vendor summaries, and I found no direct Gartner text on how each of the five CTEM stages (scope, discover, prioritise, validate, mobilise) is defined.
- Frost & Sullivan, tl;dr sec and Software Analyst Cyber Research coverage was not retrieved; a Frost & Sullivan award PDF for Cymulate exists but I did not read it — [Cymulate Frost & Sullivan PDF](https://cymulate.com/uploaded-files/2026/09/Frost-Sullivan-Customer-Value-Leadership.pdf)
- No independent, quantified comparison of false-positive rates across these vendors was found.
- No public post-mortem of a commercial automated-testing product causing harm was found; absence of reports is not evidence of absence, since such incidents would usually be private.
- Pricing units were found only for Horizon3 (per asset/IP). All others: not found.
- Specific open-source scanner names suited to each stage were not researched here; the mapping above is structural.
