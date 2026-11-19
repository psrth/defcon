# Sources

Everything looked at while designing defcon. The landscape survey itself is in [research/](research/).

## Agent skills and security tools read at source

- [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) (MIT): coverage ledger, finding states, validators. Its reconnaissance, hunting method and attack classes are the basis for much of `swarm/skills/` and the test inputs in `swarm/claims/`, rewritten in defcon's own words
- [openai/codex-security](https://github.com/openai/codex-security) (Apache-2.0): scan stages, finding identity, evals. Its threat-model and severity guidance shaped the `threat-model` and `set-risk` skills
- [openai/skills](https://github.com/openai/skills): the security-threat-model, security-ownership-map and security-best-practices skills

## Agent frameworks

- [Pi](https://pi.dev/) and its [repository](https://github.com/earendil-works/pi): chosen for the agent loop (core packages only)
- [Vercel eve](https://vercel.com/blog/introducing-eve): considered, not chosen
- [OpenSandbox](https://github.com/opensandbox-group/OpenSandbox): examined, not chosen. Sandboxes are local Docker with gVisor

## Vendor products

- [Devin Security](https://devin.ai/security)
- [OpenAI Daybreak Red Team](https://openai.com/daybreak/red-team/) and [Defense Factory](https://openai.com/daybreak/defense-factory/)
- [OpenAI Defense Factory playbook (PDF)](https://cdn.openai.com/defense-factory/downloads/defense-factory-playbook.pdf)
- [Alchemy](https://alchemy.run/): infrastructure as code, considered

## Incidents

- [Railway incident report, October 2026](https://blog.railway.com/p/incident-report-october-security-incident)
- OpenCode Console breach, October 2026: [BleepingComputer](https://www.bleepingcomputer.com/news/security/opencode-hack-exposes-api-keys-amid-ai-distillation-attacks/), [CSA research note](https://labs.cloudsecurityalliance.org/research/csa-research-note-opencode-console-provider-key-breach-20261/), [TechCrunch](https://techcrunch.com/2026/10/19/hackers-hit-ai-coding-tool-opencode-running-up-charges-on-users-ai-accounts/)
- WorkOS and the ARTEX scope escape: [Help Net Security](https://www.helpnetsecurity.com/2026/11/09/artex-goes-from-pentesting-tool-to-attacker-staple-in-three-months/), [CSA research note (PDF)](https://labs.cloudsecurityalliance.org/wp-content/uploads/2026/11/CSA_research_note_workos_artex_scope_escape_20261108-csa-styled.pdf)

## Offensive frameworks, read for harness design only

- [ARTEX (English fork)](https://github.com/BaaRai/ARTEX)
- [PentAGI](https://github.com/vxcontrol/pentagi)

## Background

- [Theorem Proving in Lean 4: Propositions and Proofs](https://lean-lang.org/theorem_proving_in_lean4/Propositions-and-Proofs/)
- OpenRouter model pages: [Kimi K3.1 Pro](https://openrouter.ai/moonshotai/kimi-k3.1-pro), [DeepSeek V4.1 Flash](https://openrouter.ai/deepseek/deepseek-v4.1-flash-1017)
