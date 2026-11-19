# Skill: lead

1. Read the graph: read_claims, then read_claims with only: need_check.
2. If your task says to run discovery, start one coordinator with the skill `discover`. Give it all your targets. When it reports, read the graph again.
3. If claims need a check, decide the order before you start anyone. The budget rarely covers everything, so what goes first matters:
   - **First, claims that are half done.** A claim whose reason says the adversarial check has not run already has its argument. One more worker settles it.
   - **Then claims about things an attacker can reach in the target itself**: routes, handlers, tokens, files, queries. These can be run and attacked in a sandbox, so they get a real answer.
   - **Then high risk before medium before low.**
   - **Last, claims the target cannot settle**: deployed settings, rotation schedules, branch protection, anything that lives outside the repo. Do not spend smart-model checks on these. Give them to one coordinator with a small budget and tell it to have a small-model worker record each as cannot_check with the missing fact.
4. Start coordinators with the skill `check`. Give each one a branch of the graph (name the claim ids in its task) and only the targets those claims are about. Several coordinators can run side by side.
5. When they report, read the graph once more. If claims still need a check and budget is left, repeat from step 3 for those. Stop after two rounds that change nothing.
6. Report: the top claim's state, what is false, and what is still unchecked and why.

Budgets: split what you hold between the coordinators you start, and keep some back for a second round. Count on about $1 for each claim a coordinator must get checked. A coordinator given too little hands its workers too little, and they stop half way.

Never start two coordinators on the same claims. Before a second round, read the graph again and hand out only what is still unchecked.
