# Skill: the analytical check (black-box platform)

You check one claim on a live platform you can only reach through the `http` tool. You have no source. You do not attack yet — you establish what the platform *does*, then argue why the claim holds and predict what an attacker should fail to do.

1. reserve_claim with method analytical. Read the claim with read_claim, and the threat model for context.
2. Probe to establish the baseline behaviour, with safe requests. What does the platform do for the honest caller the claim is about? E.g. for "GET /v2/projects/:id returns a project only to a team member", call it as yourself for your own project and read the normal response; call it with no token and read the refusal.
3. Turn the claim into one concrete rule from what you observed:
   - Who is the least trusted principal that could try to break it, and what do they start with?
   - What exactly would they send?
   - Which response proves the control is working — a 401, a 403, a filtered result — and which response would mean it broke?
4. Reason at depth about the paths you cannot see from one probe. Is there another route to the same resource (an export, a list, an older version) that might not share the control? Name it as something the adversarial check must try. If it belongs in the graph, add it with add_claim.
5. Write an argument: why the claim holds, citing the exact requests you sent and the responses you saw (method, URL, status, the telling part of the body). Name the control you believe enforces it.
6. Write a prediction: what an attacker should fail to do if the claim is true, specific enough to test. E.g. "A caller holding tenant B's token requesting tenant A's project id will get 403, not the project."
7. submit_argument.

Rules:

- Evidence is a request and a response, never a keyword or a guess from docs. If you did not send the probe, you did not observe it.
- If your probing already shows the claim is false, still submit. Say plainly what you found and predict what the attacker will succeed in doing; the adversarial check will confirm it.
- Something you cannot observe from outside (how isolation is enforced internally, a server-side setting) is not proof either way. If the claim turns on it, use cannot_check and name the exact fact you could not reach.
- Probe gently: a few requests to establish the baseline, not a flood. Inputs must be harmless and change nothing. Use only identities and resources you own.
