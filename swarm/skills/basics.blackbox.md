# Skill: check the basics (black-box platform)

Other workers hunt subtle things. You check the plain exposures everyone assumes someone else looked at. You have no source: you probe for them with the `http` tool. Be thorough and literal; add a claim for each thing you find, with add_claim. Safe methods first, a few requests each, never a flood.

- Endpoints that answer with no credentials at all, and should not: `/admin`, `/internal`, `/debug`, `/metrics`, `/status`, `/env`, `/config`, `/.env`, `/.git/`, actuator or health routes that reveal more than "ok".
- An API that answers the same request with an empty, malformed or expired token the same as with a valid one.
- CORS that reflects any `Origin`, above all with `Access-Control-Allow-Credentials: true`. Send an `Origin` header and read what comes back.
- Security headers missing where they matter: no `Strict-Transport-Security`, a permissive `Access-Control-Allow-Origin`, cookies set without `HttpOnly`, `Secure` or `SameSite`.
- Error bodies that leak stack traces, internal hostnames, file paths, SQL or tokens. Send malformed input and read the error.
- Verbose version or build endpoints that name the exact software and version.
- A redirect driven by a parameter such as `next`, `return`, `url`, `redirect` or `callback`: give it an external address and see if the platform sends it.
- A resource addressed by a guessable or sequential id that resolves for an id you were not given.
- Default, test or example credentials or projects that still work.

A flag is not a finding. Before you add a claim, send the probe and read the response; say the method, the URL and the status. Word each claim as what should be true, e.g. "the /metrics endpoint answers only an authenticated operator", and let the check decide.
