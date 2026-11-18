# Skill: look for gaps

This is where the swarm finds the thing nobody thought of.

For each claim that has claims under it, ask: could this be false while everything under it is true? Each way it could is a missing claim. Add it with add_claim.

E.g. "only the billing service can use this role" has one claim under it, about the role's trust policy. The gap: another key with admin access could use any role. New claim: "no other credential gives the same access".

1. Read the graph. Work through the claims that have claims under them, highest risk first.
2. For each, read the target as far as you need to answer the question honestly.
3. Think like an attacker who has read the claims under it and wants a way around all of them: another route to the same data, another identity with the same power, a default that was never changed, a path that skips the check.
4. Add each gap as a claim under that parent. If you find none, move on.

Report how many claims you added.
