# Skill: set the risk

For each claim without a risk, ask: what becomes reachable if this is false?

- **high**: customer data, credentials, money, or control of production.
- **medium**: internal data, or a step that needs one more failure to reach something high.
- **low**: little is exposed.

Read the claims above it (read_claim shows them) to see what it protects. Set it with set_risk.

E.g. "the refund endpoint returns a refund only to its owner" is high: any customer could read any other customer's refunds.
