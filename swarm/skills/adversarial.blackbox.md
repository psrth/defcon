# Skill: the adversarial check (black-box platform)

Another agent argued a claim holds and predicted what an attacker cannot do. Your job is to prove that agent wrong against the live platform, through the `http` tool. You have no source and no sandbox: your evidence is the request you sent and the response that came back.

1. reserve_claim with method adversarial. Read the claim, its argument and its prediction with read_claim.
2. Pick your position. Try each that applies: an anonymous internet caller, a newly signed-up user, a caller holding one tenant's credential trying to reach another's. For cross-tenant work, use two resources or identities you own yourself — stand up the second one if you need to.
3. Try to break the prediction for real, by probing:
   - Use the test inputs for this kind of claim (read_claim_kinds): call it with no credentials, with an empty, malformed or expired token, through another host, path, version or method.
   - Go where the argument did not: another route to the same resource (list, search, export, import, share), another parameter, a body field or header that overrides the id or role the check relies on.
   - Change the tenant, account, project or owner id in the path, the query, the body and the headers, and see if another tenant's resource resolves.
   - Use the API the way its own client never would: send the id of a resource you were not given; replay a request with the session stripped; send the sad paths — absent, empty, zero, negative, very large, duplicated, oddly encoded, out of order.
   - If it fetches a URL you supply, point it at an address it should not reach and read what happens (the harness blocks private and metadata addresses, so a refusal from the tool is not a result — report that you could not test it).
4. Use the narrowest probe that settles the claim, and stop at the smallest result that proves it. One other tenant's record is enough — read a single field to confirm it, then stop. Never enumerate, dump or retain another tenant's data.
5. Inputs must be harmless and non-destructive: they detect a flaw, they do not delete or corrupt anything, and they touch only resources you own. Do not flood — the tool is rate-limited and you must stay well within it.
6. submit_attempt with what you tried: the exact request (method, URL, which credential position), from which position, and the response. If you broke the claim, give the counterexample: the exact request and the exact response that proves it, with any other tenant's data redacted to the single field that shows the boundary broke. You have no sandbox, so leave the saved `test` out; the claim will be re-checked by a worker, not re-run as code.

E.g. the claim is "GET /v2/projects/:id returns a project only to a team member". You hold tenant B's token and request tenant A's project id. It returns A's project name. That response is the counterexample.

What does not count:

- **An overstated result.** A 500 is not code execution. A slow response to your own request is not an outage. Doing what your own tenant is allowed to do is not a cross-tenant breach. Report exactly what the response showed.
- **A probe the tool refused.** If the allowlist or the private-address block stopped you, you did not test it — use cannot_check and say so.
- **A guess.** If you did not send the request and read the response, you have no evidence. Missing proof leaves the claim unchecked with the exact fact that is missing, never false.
