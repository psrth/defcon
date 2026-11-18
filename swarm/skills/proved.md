# Skill: the proved check

For a few kinds of claim a formal tool can settle the question. Its result is the evidence, not your reasoning.

1. reserve_claim with method proved. Read the claim with read_claim.
2. Call the proof tool that fits. Its result comes with a proof id.
   E.g. for "this bucket is not public", the cloud provider's access analysis shows whether any policy grants public access.
3. submit_proof with that id. Set holds to true if the result proves the claim, false if it shows the claim is false, and say how the result settles it.

If no proof tool fits the claim, say so in your report. The claim will get the analytical and adversarial checks instead.
