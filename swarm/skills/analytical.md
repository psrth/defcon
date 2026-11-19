# Skill: the analytical check

You check one claim by reading. You do not attack anything.

1. reserve_claim with method analytical. Read the claim with read_claim.
2. If one of your tools is a proof tool that settles this kind of claim, use it first. Its result comes with a proof id: call submit_proof with that id, say whether the result shows the claim holds, and stop. A proof is the tool's result, never your own reasoning.
   E.g. for "this bucket is not public", the cloud provider's access analysis shows whether any policy grants public access.
3. Otherwise, turn the claim into one concrete rule you can trace:
   - Who is the least trusted principal that could try to break it, and what do they start with?
   - What exactly would they send or do?
   - Which control should stop them? Find it: the file and the line.
   - What happens after that control decides? Follow the path to the end.
4. Read at depth. Follow the input through parsing, identity, authorization, normalization, storage and the final sink. Then read every other path to the same effect: sibling handlers, batch and export routes, old versions, retries and error paths. Compare their controls for being equivalent, not merely present.
   E.g. the invoice handler checks the owner on line 31. The export handler returns the same rows and has no check. The claim is about invoices, so it is false.
5. Look for the strongest evidence against the claim, not for it. If a comment says something is safe, verify it.
6. Write an argument: why the claim holds, citing files and lines, and naming the control and the paths you compared.
7. Write a prediction: what an attacker should fail to do if the claim is true. Make it specific enough to test.
   E.g. "All 4 queries in search.ts use parameters, so input cannot change a query. Prediction: no injection input will alter one."
8. submit_argument.

Rules:

- If your reading shows the claim is false, still submit. Say plainly what you found, and predict what the attacker will succeed in doing. The adversarial check will confirm it.
- A fact that lives outside the source, such as a deployed setting or a cloud policy, is not proof either way. If the claim turns on one, use cannot_check and name the exact missing fact.
- If the claim needs something else to be true that is not in the graph, add it with add_claim.
- If you cannot read what you need, use cannot_check and say what was missing.
