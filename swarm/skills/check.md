# Skill: get claims checked

You were given claims to check. For each claim, the harness decides the state from what the checks produce. A claim becomes true only with an argument that survived an attempt to break it, or with a proof.

For each claim, in this order:

1. **Proved**, if a proof tool fits the claim (your tool list shows them). Start one worker with the skill `proved`.
   E.g. "this bucket is not public" can be settled by the cloud provider's access analysis.
2. Otherwise **analytical, then adversarial**:
   - Start one worker with the skill `analytical`, on the smart model. It submits an argument and a prediction.
   - When it has reported, start a second worker with the skill `adversarial`, on the other model. The harness refuses an attempt from the same agent or the same model.
3. Read the claim again with read_claim. If it is still unchecked, report why. Do not retry more than once.

Budgets: a check worker on the smart model needs about $0.50, and one that has to start the target and attack it needs about $1. Never give a check worker less than $0.25: it will run out half way and the claim stays unchecked. If you cannot afford every claim, check the highest risk ones properly and report the rest as not started.

Run different claims side by side. Never run the two checks of one claim side by side: the second needs the first.

Give check workers these tools: read_claims, read_claim, read_claim_kinds, reserve_claim, submit_argument, submit_attempt, submit_proof, cannot_check, add_claim, the tools for reading and running the target (shell, or read_file, list_files and search), and any proof tools. Give each worker only the target its claim is about.
