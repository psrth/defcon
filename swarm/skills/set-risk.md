# Skill: set the risk

Risk is how much is exposed if the claim is false. It is not how likely the claim is to be false, and it is not how sure anyone is.

For each claim without a risk, read the claims above it (read_claim shows them) to see what it protects, then judge three things:

1. **Who could do it.** What access does the attacker need to start with: none, a free account, a staff login, an internal credential?
2. **Which boundary breaks.** What line is crossed: between customers, between a user and an admin, between the internet and the inside?
3. **What they gain.** The new thing they can read or do that they could not before.

Then set it with set_risk:

- **high**: a low-trust actor gains something substantial. Customer or business data, reusable credentials, account takeover, acting as another user or tenant, control of production, or money.
  E.g. "the refund endpoint returns a refund only to its owner": any customer could read any other customer's refunds.
- **medium**: a real weakness with bounded impact. Non-secret internal information, a narrow unauthorized change, a contained disruption, or a step that needs one more failure to reach something high.
- **low**: little is exposed, and you can say why its reach is limited.

Rules:

- If you cannot state the concrete damage, the risk is lower than it feels.
- Do not use low to mean "not sure". If you are unsure what a claim protects, say so in your report and set it by the worst case you can actually trace.
- A dangerous function, a production label or a powerful credential does not make a claim high on its own. The path from the attacker to the gain does.
