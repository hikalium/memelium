# A policy is written by the recorded procedure {#0c669784-f5a2-46be-8cf1-eaeaa283edd2}

Level: MUST

This policy applies to the whole policy corpus. The policy corpus has two roots. The root `policy/`
holds the general rules, and the root `project_policy/` holds the rules written for one project.
This policy covers every new policy file under either root and every change to a policy file that
is already there. A change means a new policy, a change to what a policy requires, to when a policy
applies, to a policy's level, to a policy's bullets, to a policy's reasons or to how a policy is
enforced, and retiring a policy into its stub. A change that does not alter any rule is outside
this policy. Examples of such a change are fixing a typo, re-wrapping lines, rewording a sentence
without altering what is required, replacing a character with one that
[should/checked-in-text-stays-in-a-ruled-character-set](#25d130be-f5d9-47aa-a4f4-34ada9956889)
allows, and correcting a reference so that the reference points at the policy it always meant. The
exclusions above do not change who may write to `must/`. Who may write to `must/` is still decided
by [must/sudo-and-policy-authority](#2d229898-5495-4035-a6a5-67be3463e56f).

A policy MUST be written by following the written procedure the project keeps for writing a policy.
The project keeps one enforcement table, a file with one entry per live general policy, keyed by
the UUID of the policy, and the concrete file names and identifiers a policy's enforcement rests on
are written there. The path of the procedure document is recorded in that table, in the entry for
this policy. A policy MUST NOT be committed before the verification step of the procedure passes.
The procedure lists what a policy is judged on, such as whether a policy states one rule, carries a
test for when it applies, states what following it costs and says where a case outside it goes.
This policy makes that list binding wherever the procedure writes it, and the procedure is the only
place where the list is written down, so this policy does not count the items or copy the list. To
improve how policies are written, edit the procedure, not this file.

- The procedure describes how to do the work. The procedure does not create rules. Where the
  procedure and a policy disagree, the policy wins, and the procedure MUST be corrected to match
  the policy.
- Who may make the edit does not change. A change to a `must/` policy needs an explicit decision
  by a human ([must/sudo-and-policy-authority](#2d229898-5495-4035-a6a5-67be3463e56f)). The
  ruling step of the procedure is how the human decision is asked for
  ([must/ask-for-a-ruling-with-the-question-tool](#33f9b9d0-fe2d-4199-a8b8-e3a90c3e67e7)).

This policy exists because there has to be one place that says what a policy has to contain.
Without one place, each author writes a policy from whatever the author happens to remember. The
policies then differ in substance even when the format is the same. A check keeps the format the
same. No check keeps the test for when a policy applies, the cost of following a policy, and the
routing of cases outside a policy. Some policies have the test, the cost and the routing, and other
policies do not. A policy without a test for when the policy applies gets applied to every case
that looks similar. No check can see the over-application. The policy reads as authoritative either
way, and a reader who applies the policy too widely is still following the policy as written.
Naming one procedure and making the procedure binding here means every policy is judged the same
way, whoever writes the policy. Naming one procedure also puts the list in one place, where the
list can be improved once for every policy that follows.

This policy is enforced by convention and by review. The mechanical checks of the procedure support
the convention and the review. The mechanical checks cover the policy format, the file names, the
UUID anchors, the retirement stubs, that every reference resolves and shows the current name, and
that the code and tests named in the project's enforcement table exist. References to documents are
checked too. The policy gate runs as part of the full test suite. Whether a draft has a test for
when the draft applies, states the cost, and routes the cases outside the draft is a question of
meaning. The question of meaning is left to the author's own reading and to the review that comes
with the ruling.
