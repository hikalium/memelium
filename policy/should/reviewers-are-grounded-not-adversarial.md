# A reviewer is asked for grounded verdicts, never framed as adversarial {#ae1bcf35-3f3e-4631-9073-d70b7f7eff2a}

Level: SHOULD
Scope: every prompt that asks a model -- a subagent, a judge, an evaluator, a reviewing session --
to review or critique an artifact, and every procedure that defines such a review. Companion to
[should/suspect-the-prompt-before-the-model](#7cd67eb9-4848-43d5-ad81-60d74988f133) (state
conclusions as measured mechanisms, not motives) and
[must/parse-only-the-format-you-asked-for](#4d6f3916-ec4c-45fa-95f1-44d1329d75f5) (do not build on a
habit the prompt never asked for).

A review prompt SHOULD NOT instruct the reviewer to assume the artifact is defective, to read it
adversarially, or to find problems. It SHOULD instead require that every verdict, in either
direction, is carried by evidence from the artifact itself.

- A finding names the line, what is wrong with it, and why.
- A clean verdict is stated as a verdict, with its own grounding: what was checked, and which
  passage satisfies it. Neither silence nor an ungrounded "looks good" is an acceptable result.
- The number of findings is not a measure of the review. A review that reports zero findings and
  grounds that conclusion is a correct deliverable.
- A retry branch on an unsatisfactory review SHOULD send back an ungrounded pass, never demand
  that defects be produced.

Route what cannot be settled, rather than deciding it. When a question cannot be resolved after
actually consulting the evidence available to the reviewer (the files, the tools, the reference
material), it is escalated as an open question with its scope: what needs confirming, what was
already tried, and what information or access would settle it. Reaching for escalation because the
answer is not already in context, without going to the evidence, is not permitted. Distinguish the
two destinations: what the document itself cannot answer is a question for its author; what the
reviewer cannot judge for want of evidence is an open item for the level above, which may have the
access to settle it.

Rationale: the adversarial framing manufactures false positives, because a reviewer told to find
defects will produce them where none exist. That is not the opposite of rubber-stamping but its
mirror image -- both replace evidence with a prior, and neither improves the artifact. Grounding
both directions is what removes the prior. The escalation rule above answers a companion failure:
a reviewer deferring an item it had the means to check.

Enforcement: convention and review of the reviewing prompt itself, including its fairness stance
and its treatment of unresolved questions.
