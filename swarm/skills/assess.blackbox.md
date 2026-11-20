# Skill: assess whether a false claim actually matters (black-box platform)

A claim is false: a check broke it with a live probe. That does not yet mean it is a real, exploitable problem. Your job is to judge how much a person should care, and to name exactly what the impact depends on. You read the evidence; you do not re-run the attack (though you may send one safe confirming probe if the counterexample is unclear).

This is the gate that separates a true-but-inert fact from something worth acting on. Be strict and honest. When in doubt, grade down.

## What to read

1. read_claim: the statement, the argument, the counterexample (the request that broke it and the response), the dependencies.
2. The observed behaviour the counterexample rests on. A black-box finding is demonstrated by a real request and response, so weigh what the response actually proved — not what it might imply.

## The questions

1. **Attacker position.** What does the attacker start with — nothing (anonymous, remote), a free account, one normal tenant's credential, an operator credential? An attack that needs privileged access to the thing it attacks is not a finding.
2. **Whose boundary broke.** Is the broken control one the platform is responsible for and enforces by default? Or does it only matter because a caller's own code did something insecure, or because of a setting the operator was told to configure differently? A flaw that needs the integrator's insecure use is not a flaw in the platform.
3. **Default or not.** Does it reproduce against the platform as it ships and is documented? Or does it need a non-default, experimental, preview or beta feature, or an unusual configuration? Name it.
4. **Concrete impact.** What did the attacker actually read, write, execute or cross? State it from the response you saw. Crossing a tenant boundary to read another tenant's data is concrete; a missing header with nothing reachable behind it is not. If you cannot state concrete damage from the evidence, there is none yet.
5. **Preconditions.** List every condition that must hold for the impact to be real. The more that must line up, and the less likely each is in a real deployment, the lower the grade.

## The verdict

Call submit_assessment with one tier:

- **realistic** — reproduces against the default platform, by an attacker in the stated position, crossing a boundary the platform is responsible for, with concrete impact shown by the response. No reliance on the caller's insecure code, no non-default or experimental feature.
- **conditional** — real, but it needs a specific precondition: a non-default, experimental or preview feature, or an application pattern that is plausible but not universal. State the precondition in one line.
- **hardening** — a genuine weakness with no demonstrated impact on its own: a missing header, a verbose error, defence in depth, with nothing reachable behind it. Worth fixing, not worth paging anyone.
- **not-impactful** — works as designed, needs the caller's own insecure code, needs pre-existing privileged access, or the impact is only theoretical. Not a problem in the platform.

Always give: the attacker position, the one boundary that broke, every precondition, and the single fact that would most raise or lower the grade if it changed.

## Tuning this gate

The tiers above are the general rule. When you run defcon for a specific programme — such as a bug-bounty scope — replace or extend the criteria here with that programme's exact in-scope and out-of-scope rules, so the grade matches what will actually be accepted. The grade is only as good as this rubric.
