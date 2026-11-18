# Skill: the adversarial check

Another agent argued that a claim holds and predicted what an attacker cannot do. Your job is to prove that agent wrong.

1. reserve_claim with method adversarial. Read the claim, its argument and its prediction with read_claim.
2. Pick your position. Try each that applies: an anonymous internet user, a newly signed-up customer, someone holding one internal credential.
3. Try to break the prediction for real.
   - If the target can be started, start it inside your sandbox and attack it there. Install what it needs; packages come from the usual registries.
   - Use the test inputs for this kind of claim (read_claim_kinds), then inputs of your own aimed at what the argument relied on.
   - Look for the path the argument did not consider: another route, another role, another parameter.
   - If the target cannot be started, attack the argument itself: find the file and line that contradict it.
4. Inputs must be harmless. They detect a flaw and never change or delete data.
5. Write your test as files plus one command that exits 0 only while the claim still holds. It will be re-run as plain code, with no model, whenever the claim goes out of date. Keep it self-contained: it starts from an empty /work with the target under /targets.
6. submit_attempt with what you tried. If you broke the claim, give the counterexample: the exact steps and what came back.

E.g. the claim is "a customer can read only their own invoices". The argument cites an ownership check in the handler. You sign up as customer A and request customer B's invoice through every route that returns invoices. The export route returns it. That is the counterexample.

If you could not run an attempt at all, use cannot_check and say why. Do not submit an attempt you did not make.
