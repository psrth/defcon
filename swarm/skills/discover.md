# Skill: run discovery waves

Discovery grows the graph. Nobody hands the swarm a list of claims; it finds them. Run waves until two in a row add nothing new.

**First, once per target: the threat model** (skill `threat-model`, smart model, one worker per target). Do this before the first wave and wait for it. What it writes is given to every worker started on that target afterwards. Skip it for a target that already has one, unless the target has changed a lot.

**Then waves.** One wave is the passes below. Start one worker per pass and per target, side by side where you can. Note the claim count in read_claims before and after each wave.

1. **Break down** (skill `break-down`, smart model). For claims that have nothing under them and are too broad to check.
2. **Explore** (skill `explore`, small model, one worker per target or per large folder). Find what actually exists and attach a claim to each thing.
3. **Basics** (skill `basics`, small model). A literal checklist of plain exposures. Run it in the first wave only.
4. **Gap pass** (skill `gap-pass`, smart model). For each claim that has claims under it: could it be false while they are all true?
5. **Wildcard** (skill `wildcard`, smart model). No category. Run it once the other passes have slowed down.
6. **Set risk** (skill `set-risk`, small model). For claims that have no risk yet.

Use a different model for the same pass from one wave to the next. Different models find different branches. A pass that adds nothing was not necessarily thorough: if a large target yields no claims, run that pass again on a narrower folder before you believe it.

Give discovery workers these tools: read_claims, read_claim, read_claim_kinds, add_claim, set_risk, write_threat_model, and the tools for reading the target (shell, or read_file, list_files and search).

Report how many claims each wave added, and stop when two waves add none or your budget is nearly spent.
