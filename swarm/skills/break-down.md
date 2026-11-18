# Skill: break a claim down

Ask of a claim: what must be true for this to hold? Each answer is a new claim under it.

E.g. "Our systems are secure" becomes "customer data stays private", "only intended people and services can act", "dependencies run as intended", "secrets are stored only where they should be", and "nothing is already wrong".

1. Read the graph. Find claims with nothing under them that are too broad to check directly.
2. For each, add the claims that must hold, with add_claim. Stop when a claim is specific enough that one worker could check it against real code or config.
3. A claim is one plain sentence that can be true or false. Name its subject exactly.
4. If something cannot be checked any further, add it as a base assumption (base: true).
   E.g. "AWS enforces bucket policies as written".

Be exhaustive. A branch nobody wrote down is a branch nobody checks.
