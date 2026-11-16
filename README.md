# defcon
> open-source harness to run 24/7 agentic swarms that defend your systems


## design principles
- keep the code clean, well-architected, and bloat-free (eg comments / tests) so that it's easy to fork and extend
- keep the code modular so that functionality can largely be controlled via YAML files (eg specifying models, modifying )

## ideas
- setup: what are the systems that the company runs on? specifically the different infra, pipelines, access tokens, codebases, external dependencies
- connect to sources like opencve etc
- specific focus on high-value parts of the business eg likely targets / highest risk: securing HIPAA data, PII, customer secrets, access tokens, API credentials for distillation
- maybe like an RSS feed of "here are security incidents from the wild" eg railway, emudra etc - see what attack vectors swarms are exploiting eg (https://blog.railway.com/p/incident-report-october-security-incident#what-happened)
- do we let it get access to the dark web to see what data is being sold, links to ^
- quarantine mode design? something's up, let's err on the side of caution until we know whats going on
- social engineering vectors - human behavior log

## attack surfaces
- codebase: someone has access and spots a vulnerability (deep audit first, then re-review on every PR)
- every dependency
- all infra setup
- all credentials
- weird internal user behavior
- ci/cd: secrets exposed to fork PRs, actions pinned by tag not hash, broad deploy keys
- identity: sso / mfa gaps, over-privileged roles, orphan service accounts, offboarding misses
- vendors: every saas tool / oauth app with access to our data or repos
- external footprint: forgotten subdomains, dangling dns, exposed staging, public buckets, old api versions
- leaks already out there: public repos, personal githubs, docker images, source maps
- app logic: broken access checks, tenant isolation, rate limits, account takeover (scanners miss these)
- data flows: where does PHI / PII / secrets end up eg logs, error trackers, analytics, backups
- dev machines: local .env files, sketchy editor extensions, install scripts
- ai surface: prompt injection, agents / mcp servers holding creds, model api keys, this harness itself
- domain + email: registrar / dns accounts, spf / dkim / dmarc, lookalike domains
- not an attack but in scope: would our logs even show an intrusion? do backups restore?
- each surface = a YAML module with its own triggers + checks

## 24/7 agent
- not one model in an endless loop - small always-on daemon that wakes short-lived agent runs, memory lives outside the model
- wakes on events: new CVE, commit / deploy, new dependency, token created, incident write-up from the wild
- wakes on drift: inventory says one thing, reality says another eg bucket went public
- wakes on schedule: weekly re-audit of crown jewels, nightly dependency sweep
- idle time: pick a real incident and ask "could this happen to us?"
- tiers by cost: scanners / rules (seconds) -> cheap model triage (minutes) -> frontier model only for what survives. daily token budgets per tier
- case files: every investigation is a persistent record, agents read + append so runs can resume / hand off
- critic agent tries to disprove a finding before a human gets paged (alert fatigue kills these)
- daily digest, page only for high severity, approve state changes from phone
- honeytokens: fake creds planted everywhere, any use = alarm -> quarantine trigger
- heartbeat: swarm going silent is itself an alert
- replay evals: feed it past incidents, would it have caught them?
- swarm is itself a target: split agents that read untrusted content from agents that hold creds, read-only by default

## infra
- leader EC2 instance / equivalent, S3 backed, SQLite db, sandboxes spun up outside the leader
- sqlite is the queue too (jobs, case files, schedules), no redis / sqs
- litestream -> S3 so a replacement leader restores and carries on. asg of 1
- heartbeat lives off the box
- no inbound ports, ssm not ssh
- S3: evidence + transcripts, versioning + object lock so audit log can't be rewritten
- sandboxes: one per task, destroyed after, short-lived scoped creds, egress allowlist, results come back one-way eg S3 prefix
- sandboxes run anything touching untrusted content + verification against staging
- start with fargate / throwaway ec2, firecracker later maybe
- separate aws account from what it protects, cross-account read-only roles
- storage + sandbox as small interfaces picked in YAML, local mode = docker + a directory
- alchemy (https://alchemy.run/) to define infra in the repo. v2 is beta + built on Effect, so pin version and keep it inside infra/
- todo: check alchemy covers ec2 / vpc / asg / fargate, and where it keeps state

## what the incumbents sell
- palo alto: cortex agentix (agent platform), xsiam (soc), cortex cloud, prisma airs (securing ai apps / agents)
- crowdstrike: charlotte ai - prebuilt agents (malware analysis, exposure prioritization, detection rule generation) + no-code agent builder
- wiz (now google): security graph across code / cloud / runtime, green agent opens fix PRs, red agent finds authz flaws
- microsoft: security copilot agents - phishing triage, conditional access gaps, vuln remediation, threat intel briefing
- google: alert triage, malware analysis, threat hunting, detection engineering agents. codemender for auto-patching
- dropzone / prophet / 7ai / torq: autonomous alert investigation
- horizon3 / pentera / xbow: continuous automated pentesting, prove what's actually exploitable
- okta / astrix / oasis: inventory + lifecycle for service accounts, tokens, agent identities
- (all from vendor pages / roundups, so marketing not tested fact)

## ideas from ^
- alert investigation: ingest alerts we already have eg cloudtrail, guardduty, github audit log, okta logs. verdict + confidence + full reasoning trace
- fix PRs not just findings: responder writes the patch, second agent checks for regressions before a human reviews
- attack paths: inventory as a graph, rank findings by whether they chain to crown jewels
- exploitability proof: confirm reachable in staging before ranking high, do-no-harm rules, drive existing tools
- detection engineering: after each incident from the wild, write a detection rule for our logs
- hypothesis-driven hunts eg "assume a CI token leaked, what would we see?"
- machine identity inventory: every token / service account / agent has an owner, scope, age, rotation date
- ai asset discovery: agents, mcp servers, model keys in use, including undeclared ones
- learn from verdicts: marking a finding wrong goes into memory so it doesn't come back
- phishing inbox: employees forward sketchy emails, agent triages
- everyone ships recommend-only by default, autonomy configurable per action type
- skip endpoint sensors / firewalls, ingest their alerts instead

## implementation
- ts + bun base
- frontier is blocking cybersec conversations
