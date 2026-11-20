# Skill: write the threat model (black-box platform)

This target has no source. It is a live platform, described in its manifest, that you can only reach through the `http` tool. Your job is to map it by probing, so every later worker starts with a picture instead of guessing. Keep it to facts you observed: each one is a request you sent and the response that came back.

Read the manifest text you were given (what the platform is and which hosts you may reach), then probe to map it. Use safe methods first — GET, HEAD, OPTIONS — before anything that writes. Save one document with write_threat_model, under these headings:

1. **What it is.** The product, who uses it, who operates it, and the ordinary sensitive actions. Name the hosts you can reach and what each appears to be (the public app, an API, a control plane).
2. **How to reach it.** The base URLs, how a caller is identified (a session cookie, a bearer token the harness holds for you, nothing), and which parts answer without credentials. Note the shape of the API: versions, resource paths, what a normal response looks like.
3. **What is worth protecting.** Data, money, credentials, and the power to act as someone else or another tenant. Name the resources you can see (projects, deployments, sandboxes, tokens, team settings) and which hold sensitive state.
4. **Who acts.** Each kind of principal, least trusted first: an anonymous internet caller, a signed-up user, your own tenant, another tenant, an operator. For each, what it may do by design.
5. **Where input enters.** Every endpoint, parameter, header and body field you found. For each, how the caller is identified and where you would expect the authorization check to be. List the routes you confirmed answer, with the method and the status they returned.
6. **Trust boundaries.** Where authority crosses from one principal or tenant to another, and which control should guard each crossing: between anonymous and signed-in, between your tenant and another, between a user and an operator.
7. **What an attacker starts with, and does not have.** E.g. "can reach the public API unauthenticated; holds one tenant's token (brokered by the harness); does not hold a second tenant's token or any operator credential".
8. **What probing cannot show.** Anything decisive you cannot observe from outside: internal network layout, how isolation is enforced under the hood, server-side logs. These become claims that stay unchecked, honestly.

Rules:

- Evidence is a request and a response. "The route exists" means you called it and it answered; say the method, the URL and the status. A guess from the product's docs is not evidence — confirm it with a probe.
- Probe gently. Safe, read-only requests to map the surface; a handful, not a flood. The `http` tool is rate-limited, and you must never try to overwhelm the platform.
- Use only identities and resources you own or create. To reason about cross-tenant boundaries later, note how you would stand up a second tenant or resource of your own.
- Never print a credential's value, including one the harness attaches for you.

Then add the claims your map calls for, with add_claim: one per endpoint, resource and boundary you listed.
