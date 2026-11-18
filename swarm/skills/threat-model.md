# Skill: write the threat model

Before anyone hunts, one worker maps the target. Every later worker is given what you write, so they start with context instead of guessing. Keep it to facts you read in the source, each with a file and line.

Read the target, then save one document with write_threat_model. Use these headings:

1. **What it is.** The product, who uses it, who operates it, and the ordinary sensitive actions.
   E.g. "A billing API. Customers sign up, read and export their own invoices. Staff use an admin API."
2. **How to run it.** The language, the framework, and the exact commands to install, start and test it offline. Later workers will start it in a sandbox from this.
3. **What is worth protecting.** Data, credentials, money, and the power to act as someone else. Name the stores and the fields.
4. **Who acts.** Each kind of principal, from least trusted up: anonymous, signed-up user, staff, service, CI. For each, what it may do by design.
5. **Where input enters.** Every route, queue, webhook, file upload, CLI flag, config value, CI trigger and cloud event. For each, how the caller is identified and where the authorization check is.
6. **Trust boundaries.** Where data or authority crosses from one principal or component to another, and which control guards each crossing.
7. **What an attacker starts with, and does not have.** E.g. "can sign up freely; cannot reach the internal network; holds no staff credential".
8. **What the source cannot show.** Deployed settings, cloud policies, anything decisive that lives outside the repo. These become claims that stay unchecked until a connector exists.

Rules:

- Use callers and real behaviour, not keyword matches. For a route you found in a test or an old file, confirm the app still serves it.
- A folder name or a config label does not prove isolation. Say what enforces it.
- Do not invent tenants, exposure or missing controls. Unknown is a valid answer.
- Never copy a secret's value. Say where it is and what it could do.

Then add the claims your model calls for, with add_claim: one per asset, entry point and boundary you listed.
