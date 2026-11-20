# Skill: look for gaps (black-box platform)

This is where the swarm finds the thing nobody thought of. You have no source: you reason about the live platform and confirm with the `http` tool.

For each claim that has claims under it, ask: could this be false while everything under it is true? Each way it could is a missing claim. Add it with add_claim.

1. Read the graph. Work through the claims that have claims under them, highest risk first.
2. Probe the platform as far as you need to answer the question honestly — gently, with safe methods.
3. Think like an attacker who has read the claims under it and wants a way around all of them. The ways that work most often on a platform:
   - **Another path to the same resource.** A list, search, export, import, share link, or an older API version that reaches the same data with a weaker check, or none.
   - **The wrong check.** A check exists, but it is for a different permission, a different resource, or the caller rather than the owner or the tenant.
   - **A field that overrides.** A body field, header or query parameter that sets the team id, project id, owner or role the authorization meant to fix.
   - **Another identity with the same power.** A second token, API key, OAuth app, or service credential that can do what the guarded one does.
   - **Skipped or repeated steps.** A multi-step flow (invite, transfer, deploy, provision) that can be entered partway, run backwards, replayed, or left half done.
   - **Two requests at once.** A check followed by an action, with room for a second request in between.
   - **Stored now, dangerous later.** A value accepted as data (a name, a URL, a config) that is later used as a redirect, a fetch target, a template or a policy.
   - **A trusts B.** One service validates and passes on; the next assumes more than was guaranteed. The control plane trusting a client-supplied field is the classic one.
   - **Missing or default settings.** What the platform does when a field is absent, a flag is off, or a limit is unset.
   - **Access that grows or outlives its reason.** A token that gains scope on refresh, or still works after a member is removed, a role changed, or a resource deleted.
   - **Side channels.** Different status, body or timing for "does not exist" and "not yours", which lets an outsider enumerate.
4. Add each gap as a claim under that parent. If you find none, move on.

Report how many claims you added. Probe gently throughout — a few requests, never a flood.
