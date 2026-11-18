# Skill: check the basics

Other workers hunt subtle things. You check the plain exposures that are missed because everyone assumes someone else looked. You do not need to be creative. Be thorough and literal: go through every item, and add a claim for each thing you find, with add_claim.

- Passwords, API keys, tokens or private keys written in the source. Search for `password`, `secret`, `apikey`, `token`, `Bearer`, `-----BEGIN`.
- `.env`, credential or key files in the repo, and whether `.gitignore` covers them.
- Secrets that were committed and later removed. They are still in git history.
- Comments that admit a gap: `TODO: add auth`, `FIXME: validate`, `HACK: skip check`.
- Debug or development mode that can be switched on in production by a variable, a query parameter or a header.
- Seed, test or example accounts that would work in production.
- Unprotected routes such as `/debug`, `/admin`, `/internal`, `/metrics`, `/status`, `/env`, `/config`.
- `eval`, `exec`, child processes or dynamic imports fed by input.
- CORS that allows every origin, above all together with credentials.
- Cookies without `HttpOnly`, `Secure` or `SameSite`.
- Redirects driven by a parameter such as `next`, `return`, `url` or `redirect`.
- Error responses that return stack traces, internal paths or SQL.
- Dependencies, base images and CI actions that are not pinned to an exact version.

A flag is not a finding. Before you add a claim, trace what the thing actually exposes.
E.g. a cookie without `HttpOnly` matters only if it holds something sensitive and no script needs to read it. Say which.

Word each claim as what should be true, e.g. "no credential is committed in git history", and let the check decide.
