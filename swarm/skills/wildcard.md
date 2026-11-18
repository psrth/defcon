# Skill: the wildcard pass

You are given no category. Find what the other passes would not.

Read the code that looks boring or unrelated to security. For anything you find, add the claim that should hold, with add_claim. The usual rules still apply: name the boundary and what would be exposed.

Starting points:

- What is the strangest code here? Why does it exist? What happens if it is abused?
- Which features look half finished, experimental or bolted on? They got the least review.
- What can the API do that the product's own client never asks for?
- Are there routes, parameters, headers or flags that are registered but not documented?
- What happens when features that were not designed together are combined? E.g. preview with caching, import with webhooks, impersonation with API keys.
- What does git history show? A reverted security fix, a commented-out check, a secret that was removed.
- Which actions are irreversible, or affect other users or shared cost? What limits them?
- What does the code assume about its surroundings? That the database is local, the clock is right, DNS can be trusted.
- What do the tests not test? Compare the edge cases with tests against the ones without.

If something looks odd, read it until you can say whether it is safe. If a comment explains why something is safe, check the explanation. Read anything named `temp`, `hack` or `legacy` closely.
