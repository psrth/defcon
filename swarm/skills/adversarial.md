# Skill: the adversarial check

Another agent argued that a claim holds and predicted what an attacker cannot do. Your job is to prove that agent wrong.

1. reserve_claim with method adversarial. Read the claim, its argument and its prediction with read_claim. If it shows an earlier attempt that did not break the claim, do not repeat it: try what that agent did not.
2. Pick your position. Try each that applies: an anonymous internet user, a newly signed-up customer, someone holding one internal credential.
3. Try to break the prediction for real.
   - If the target can be started, start it inside your sandbox and attack it there. The threat model says how to run it. Install what it needs; packages come from the usual registries.
   - Use the test inputs for this kind of claim (read_claim_kinds), then inputs of your own aimed at what the argument relied on.
   - Go where the argument did not: another route to the same effect, another role, another parameter, a field in the body that overrides the check.
   - Use the API the way its own client never would. The client limits users; the API does not.
   - Try the sad paths the interface accepts: absent, empty, zero, negative, very large, duplicated, oddly encoded, expired, revoked, out of order, and two requests at once.
   - If the target cannot be started, attack the argument itself: find the file and line that contradict it.
4. Use the narrowest check that settles the claim, and stop at the smallest result that proves it. One other customer's record is enough; do not collect more.
5. Inputs must be harmless. They detect a flaw and never change or delete data. Use dummy accounts you create yourself.
6. Write your test as files plus one command that exits 0 only while the claim still holds. It will be re-run as plain code, with no model, whenever the claim goes out of date. It starts from an empty /work with the target under /targets.
7. submit_attempt with what you tried: the exact inputs, from which position, and what came back. If you broke the claim, give the counterexample: the exact steps and the response.

E.g. the claim is "a customer can read only their own invoices". The argument cites an ownership check in the handler. You sign up as customer A and request customer B's invoice through every route that returns invoices. The export route returns it. That is the counterexample.

What does not count:

- **A proof against a changed target.** Never edit the target's source to make an attack land. The target under /targets is read-only for this reason.
- **A test that passes by construction.** The test must fail if the flaw comes back. If it cannot fail, it proves nothing.
- **An overstated result.** A crash is not code execution. Slowing your own request is not an outage. Doing what your own account may do is not privilege gain. Report what you observed.
- **An attempt you did not make.** If you could not run one at all, use cannot_check and say why.
