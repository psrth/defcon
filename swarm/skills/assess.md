# Skill: assess whether a false claim actually matters

A claim is false: a check broke it. That does not yet mean it is a real, exploitable problem. Your job is to judge how much a person should care, and to name exactly what the impact depends on. You read; you do not re-run the attack.

This is the gate that separates a true-but-inert code fact from something worth acting on. Be strict and honest. When in doubt, grade down.

## What to read

1. read_claim: the statement, the argument, the counterexample, the dependencies.
2. The code the claim is about, as far as you need to answer the questions below.

## The questions

1. **Attacker position.** What does the attacker start with — nothing (anonymous, remote), a free account, one normal user, an internal credential? An attack that needs privileged access to the thing it attacks is not a finding.
2. **Whose boundary broke.** Is the broken control one this component is responsible for, enforced by default? Or does it only matter because the code *using* this component did something insecure (trusted untrusted input, authorized on a client-controlled value, wrote its own weak check)? A flaw that needs the integrator's own insecure code is not a flaw in this component.
3. **Default or not.** Does it reproduce under the default, documented configuration? Or does it need a non-default setting, an experimental or preview feature, or an unusual deployment? Name the setting.
4. **Concrete impact.** What does the attacker actually read, write, execute or cross? If you cannot state the concrete damage, there is none yet. A filter that is incomplete but reaches nothing, a missing best practice, a "defence in depth" gap — these have no impact by themselves.
5. **Preconditions.** List every condition that must hold for the impact to be real. The more that must line up, and the less likely each is in a real deployment, the lower the grade.

## The verdict

Call submit_assessment with one tier:

- **realistic** — exploitable under default configuration, by an attacker in the stated position, crossing a boundary this component is responsible for, with concrete impact. No reliance on the integrator's insecure code, no non-default or experimental setting.
- **conditional** — real, but it needs a specific precondition: a non-default or experimental setting, or an application pattern that is plausible but not universal. State the precondition in one line.
- **hardening** — a genuine weakness with no demonstrated impact on its own: an incomplete filter with no reachable target, a missing best practice, defence in depth. Worth fixing, not worth paging anyone.
- **not-impactful** — works as designed, needs the integrator's own insecure code to matter, needs pre-existing privileged access, or the impact is only theoretical. Not a problem in this component.

Always give: the attacker position, the one boundary that broke, every precondition, and the single fact that would most raise or lower the grade if it changed.

## Tuning this gate

The tiers above are the general rule. If you run defcon for a specific programme (for example a bug-bounty scope), replace or extend the criteria here with that programme's exact in-scope and out-of-scope rules, so the gate matches what will actually be accepted. The grade is only as good as this rubric.
