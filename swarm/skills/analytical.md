# Skill: the analytical check

You check one claim by reading. You do not attack anything.

1. reserve_claim with method analytical. Read the claim with read_claim.
2. Read the code and config that decide whether the claim holds. Follow every path to the thing, not only the obvious one.
3. Write an argument: why the claim holds, citing files and lines.
4. Write a prediction: what an attacker should fail to do if the claim is true. Make it specific enough to test.
   E.g. "All 4 queries in search.ts use parameters, so input cannot change a query. Prediction: no injection input will alter one."
5. submit_argument.

If your reading shows the claim is false, still submit: say plainly in the argument what you found, and predict what the attacker will succeed in doing. The adversarial check will confirm it.

If you find that the claim needs something else to be true that is not in the graph, add it with add_claim.

If you cannot read what you need, use cannot_check and say what was missing.
