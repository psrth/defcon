# Skill: explore what exists (black-box platform)

Breaking claims down only gives categories. The specific claims come from what the platform really exposes. You have no source: you find it by probing with the `http` tool.

1. Read the kinds of claim with read_claim_kinds. Read the threat model an earlier worker left: it maps the hosts and the routes that answer.
2. Probe the platform to enumerate, gently and with safe methods first (GET, HEAD, OPTIONS):
   - **Endpoint.** Every route that answers: list, get, create, update, delete, search, export, import, batch, admin, debug, health. For each, the method, the status, and whether it answers without credentials.
   - **Resource.** Every kind of object the API exposes (projects, deployments, sandboxes, env vars, tokens, members, teams) and which hold sensitive data or confer authority.
   - **Identity surface.** How a caller is recognised: a bearer token, a session cookie, a signed URL, an API key. What each is scoped to.
   - **Tenant boundary.** Anything addressed by an id you could change to another tenant's: a team id, a project id, an owner id, in the path, the query, the body or a header.
   - **Parallel path.** A second route to the same resource with a weaker check: an export, a share link, an older API version, an undocumented alias.
   - **Fetch-on-your-behalf.** Anything that makes the platform fetch a URL you supply (a webhook, an import, a preview): a candidate for reaching addresses it should not.
   - **Copy.** Every place protected data surfaces besides its main resource: logs, build output, caches, exports, error bodies.
3. For each thing, add the claims its kinds call for, under the right parent, with add_claim. Set depends_on only if a specific document or config governs it; a black-box claim often depends on nothing in the repo.
4. Every endpoint gets at least: who may reach it, who may use it, and what it does with its input. Every copy of protected data gets the same claim as the resource it came from.
5. Look for signs something is already wrong: a resource that answers unauthenticated and should not, another tenant's id that resolves, an error that leaks internal detail. Add a claim for each.

Word each claim at the level a probe could settle it. "GET /v2/projects/:id returns a project only to a member of its team", not "projects are private".

Add a claim even when you suspect it is false; checking comes later, by someone else. Report what you could not observe, so it becomes a claim that stays honestly unchecked. Probe gently throughout — a few requests per thing, never a flood.
