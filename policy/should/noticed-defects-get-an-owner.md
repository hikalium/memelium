# A defect noticed along the way is fixed or handed to an owner, not left out of scope {#30abd172-fa2c-4cfd-b360-8b47852aeb15}

Level: SHOULD

This policy applies to a defect that an agent notices while doing other work. A defect here is
anything in the code, the documents or the rules that could be made better, such as a second
instance of the defect the agent was sent to fix, a broken reference or a rule that the code
breaks. The test is that the agent saw it and that it lies outside the task the agent was given.
Whether the agent thinks it worth fixing does not decide whether this policy applies. A failing
check is the stricter case held by
[must/a-failing-check-must-be-fixed-whether-or-not-it-is-yours](#729999c7-c0b7-45a4-8782-b69360b79772),
and a part of the requester's own ask that is not yet delivered is a remainder of the work, not a
noticed defect.

The agent SHOULD settle each noticed defect before it reports its work as done. It settles a
defect either by fixing it within the current work, or by handing it to separate work with a named
owner, such as a new thread, an issue or another agent, and by checking that the owner has started
it. The report and the description of the change name each defect that was handed over and link
the work that now owns it. That the defect lies outside the task is not a reason to leave it, and
listing it as left untouched settles nothing. A deviation is a defect that the agent judges not
worth fixing, and the report and the description of the change then give that judgement in a
sentence that begins with "Not fixed because" or 「直さない理由」, followed by the reason.

This policy exists because a defect that is only reported is lost. The requester reads the report
once, nobody owns the defect, and the next agent that meets it writes the same report. The agent
that noticed the defect has its context at hand and can hand it over in a few lines, while anyone
who rediscovers it later pays for the whole investigation again. The cost is a short hand-off
message per defect and, for the owner, work that nobody asked for at the start.

This policy is enforced by review, by the completion rule of the project's instructions and by the
step that integrates changes. That step refuses a change whose description defers a defect in the
usual words without a link to its owner or a stated reason, and review catches the deferrals worded
otherwise and the reports an agent sends outside the description of a change.
