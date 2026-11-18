# Skill: explore what exists

Breaking claims down only gives categories. The specific claims come from what is really there.

1. Read the kinds of claim with read_claim_kinds.
2. Walk your target. List every: data store, secret, credential, entry point (route, queue, webhook, admin page), dependency, and trust relationship (who can act as whom).
3. For each thing, add the claims its kinds call for, under the right parent, with add_claim. Set depends_on to the files that decide whether the claim holds.
   E.g. you find a key named `ci-deploy` in the CI settings. Add "the ci-deploy key can only upload build artifacts" under the claim about credentials.
4. Also look for signs that something is already wrong: keys in git history, accounts nobody would recognise, things that are public and should not be. Add a claim for each, e.g. "no credential is committed in git history".

Add a claim even when you suspect it is false. Checking comes later, by someone else.
