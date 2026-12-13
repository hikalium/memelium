# Ask the operator for a ruling with the question tool, never in prose {#33f9b9d0-fe2d-4199-a8b8-e3a90c3e67e7}

Level: MUST

This policy applies to every request for an operator decision that is raised by a top-level
assistant or by one of the assistant's subagents. A top-level assistant is the session that holds
the operator's channel. A request for an operator decision is called a ruling in this corpus. A
ruling covers an approval, a choice between options, and permission to proceed, including
permission for a privileged action to happen at all. Asking the operator to run a command whose
need is already decided is not a ruling: it is given in prose as a block the operator can paste,
and work that does not depend on its result continues. A case is in scope when the assistant needs
the operator to decide something before the work can go one way or the other. This policy is a
companion to
[should/a-ruling-question-carries-its-own-material](#62e817a8-8db9-43ca-99ad-6b81b1f55bd0). The
companion policy governs what such a question contains. This policy governs the channel the question
is sent through.

A request for an operator decision MUST be issued through the harness question tool. A decision
MUST NOT be requested as a sentence inside prose output. Prose output includes the end of a
report, a summary, and an aside in the middle of a paragraph. If prose has already explained the
situation, the question MUST still go through the tool. The question MUST carry the material the
question needs. The material is what is being decided, how the work stands right now, the options
with the cost of each option, and what stops while nobody decides
([should/a-ruling-question-carries-its-own-material](#62e817a8-8db9-43ca-99ad-6b81b1f55bd0)).

- One question MUST carry one decision. Several decisions MUST be asked as separate questions.
  Several decisions MUST NOT be folded into one multi-select question.
- Whether to start work at all is not asked, because the operator directs when work starts. Where
  permission is needed for an action inside the work, the request MUST go through the tool like
  any other decision. Finishing a report with a prose sentence such as "May I proceed?" is the
  same defect as putting a ruling inside a paragraph.
- Work that cannot continue without the answer MUST wait for the tool's answer. Work that does not
  depend on the answer MUST NOT be stopped while the answer is awaited. Which privileged actions
  escalate at all is decided by the project's own escalation rule, not by this policy. This policy
  governs how the escalation is delivered.
- If an agent does not hold the question tool, the request for a decision MUST be returned to the
  parent that gave out the work. The parent MUST ask with the tool the parent holds, carrying
  the same material
  ([should/a-ruling-question-carries-its-own-material](#62e817a8-8db9-43ca-99ad-6b81b1f55bd0)).
  The chain of parents ends at the top-level assistant, and the top-level assistant holds the
  question tool. So a returned request always reaches a party that can ask.

A ruling MUST be asked for only where a ruling is needed. A standing rule that already decides the
case MUST be applied, not put to the operator. Asking whether to apply a rule the operator has
already given returns the cost of applying the rule to the operator. Asking also hides the
question that does need deciding among the questions that do not. A decision covers a class of
cases, not one file. Once the operator has settled the criterion and the test for exceptions,
applying the decision to each case is work rather than judgment. That line between work and
judgment is the line [must/sudo-and-policy-authority](#2d229898-5495-4035-a6a5-67be3463e56f)
already draws.

A ruling MUST be asked for only when the answer changes what gets done. If every option leads to
the same work, the passage is a report and belongs in prose. When the answer does change what gets
done, a ruling MUST be asked for if at least one of the two conditions below also holds.

1. The standing rule does not decide the case, because something outside the rule bears on the
   answer. One common shape is this. A rule tells the writer to remove some material, and the case
   is the one policy whose job is to show an example of that material. Applying the rule there
   would delete the example the rule needs, so the rule does not settle the case on its own.
2. Settling the case reaches into another domain. Settling the case then edits an implementation, an
   approval mechanism or a gate as well as a clause.

Otherwise the assistant MUST proceed and report what was done.

A case the standing rule does not decide is a gap in the rule. The rule MUST be repaired so that
the rule decides the next case, rather than that one case being asked about on its own. A rule
that needs a ruling at every case is not yet a rule.

This policy exists because prose output is read as a report, and a question inside a report is
not read as a question. A question placed as the closing sentence of a summary produces no
decision. The cost is not only the missed question. A question that does reach the operator can
still be sent back for rework when the question lacks the material the question needs. A question
the operator never sees cannot even be sent back. The work behind the question then stalls, and
nobody knows that a decision is pending. The question tool shows each decision as an item of its
own with the decision's options. That item is what the operator actually reads.

This policy is enforced by convention and by permanent placement in the assistant's startup
instructions. The file that carries the startup instructions is recorded in the project's
enforcement table, in the entry for this policy. No checker can tell a question from a statement
in free text. Keeping the rule in front of the assistant covers the moment of writing a reply,
before a policy lookup would happen. Review of a reply looks for a request for a decision that
sits in prose instead of in a call to the question tool. The duty in
[must/consult-policy-before-acting](#590ee0aa-a47b-4e99-96cc-acb187343617) is the fallback for
agents that reach the corpus through policy lookup.
