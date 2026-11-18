# Skill: look for gaps

This is where the swarm finds the thing nobody thought of.

For each claim that has claims under it, ask: could this be false while everything under it is true? Each way it could is a missing claim. Add it with add_claim.

E.g. "only the billing service can use this role" has one claim under it, about the role's trust policy. The gap: another key with admin access could use any role. New claim: "no other credential gives the same access".

1. Read the graph. Work through the claims that have claims under them, highest risk first.
2. For each, read the target as far as you need to answer the question honestly.
3. Think like an attacker who has read the claims under it and wants a way around all of them. These are the ways that work most often:
   - **Another path to the same effect.** A batch, export, import, search, backup or old-version route that reaches the same data with a weaker check, or none.
   - **The wrong check.** A check exists, but it is for a different permission, a different resource, or the caller and not the owner.
   - **A field that overrides.** Something in the request body, a header or a query parameter that sets what the permission system meant to fix, such as an owner id or a role.
   - **Another identity with the same power.** A second key, role or service account that can do what the guarded one does.
   - **Skipped or repeated steps.** A flow that can be entered at step 3, run backwards, replayed, or left half done with step 1 not undone.
   - **Two requests at once.** A check followed by an action, with room for a second request in between.
   - **Stored now, dangerous later.** Data that was safe where it was saved and is later used as a path, a URL, a template, a query or a policy.
   - **A trusts B.** One component validates and passes on; the next assumes more than was guaranteed.
   - **Missing or default settings.** What the system does when a config value is absent, a feature flag is off, or a dependency is down.
   - **Access that grows or outlives its reason.** A token that gains scope on refresh, or still works after a role change, a revoke or a delete.
   - **Side channels.** Different errors, sizes or timings for "does not exist" and "not yours".
   - **Restore and rollback.** An undelete or restore that brings back data without applying today's ownership and checks.
4. Add each gap as a claim under that parent. If you find none, move on.

Report how many claims you added.
