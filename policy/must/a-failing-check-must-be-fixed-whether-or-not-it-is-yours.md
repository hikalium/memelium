# A failing check must be fixed whether or not it is yours {#729999c7-c0b7-45a4-8782-b69360b79772}

Level: MUST

This policy applies to every check that reports a verdict on the repository. Examples of such checks
are the documentation, policy and character-set gates, the test suite, the linter, and the gate that
judges an agent's work. A gate is a check whose failing verdict stops a deploy or a commit. A reader
is the person or the agent who sees the verdict. A case is in scope from the moment a reader sees a
failing verdict that a check produced against the tree as the tree is now. What the reader came to
do does not matter, and whether the reader's own change caused the failure does not matter either. A
failing verdict that nobody has seen binds nobody. Whoever starts a check MUST read the verdict the
check produces, so leaving a verdict unread does not lift this policy.

A failing check MUST be settled by the reader who sees the failure. A failing check MUST NOT be
left standing on the grounds that the current change did not cause the failure. Settling a failing
check takes one of two forms. The first form is making the check pass before the work that
encountered the failure is reported as done. The second form is asking the operator for a ruling
on the failure with the question tool
([must/ask-for-a-ruling-with-the-question-tool](#33f9b9d0-fe2d-4199-a8b8-e3a90c3e67e7)) and
carrying the ruling out. Reporting the failure and moving on is neither form. A report that the
check was already failing before the current work settles nothing. The next reader meets the same
failure and writes the same report.

- The rule follows the verdict, not the authorship. Which commit introduced the failure decides who
  can explain the failure fastest. Which commit introduced the failure MUST NOT decide whether the
  failure may stand.
- Where a policy already settles how the failing check is satisfied, the reader MUST apply the
  settled policy rather than put the question to the operator
  ([must/ask-for-a-ruling-with-the-question-tool](#33f9b9d0-fe2d-4199-a8b8-e3a90c3e67e7)). A check
  that fails raises no new question by itself.
- Where making the check pass needs a ruling, the ruling MUST be asked for at the moment the
  failure is seen, not left for whoever comes next. Examples of a fix that needs a ruling are
  rewriting a record, moving a threshold, and changing what the check demands.
- Where making the check pass is much larger than the work in hand, the reader MUST put the size of
  the fix to the operator as a ruling. The operator can rule that the fix is made now, that the fix
  goes to another session, or that the fix is carried as separate work with a named owner. Deciding
  alone to leave the failure standing is not one of the two forms.
- Asking for a ruling MUST NOT stop work that does not depend on the answer. The reader MUST NOT
  wait for the ruling before carrying on with such work. Only the work that depends on the answer
  waits for the answer. The work that encountered the failure MUST NOT be reported as done until
  the check passes or until the ruling has been carried out. Where the operator rules that the fix
  is carried as separate work, carrying the ruling out means recording that work with a named
  owner before the report is made.
- A run that ends in a failure MUST be reported as a failure, naming the check and what the check
  said.
  A reader MUST claim success only for the checks that passed.

This policy exists because a check that keeps failing stops being able to report anything. The next
regression arrives into a result that already fails. Nothing then separates the break that just
happened from the break everybody had agreed to ignore. The verdict decays from "the tree is sound"
to "the tree is sound apart from the parts we skip". No reader can act on the second sentence
without re-deriving the whole output by hand. The decay becomes permanent rather than passing
because each reader can point to an earlier author. Each reader in turn can say truthfully that the
failure predates the reader. So the failure everyone is entitled to skip is the failure nobody ever
fixes. Meanwhile the failing gate keeps stopping the deployment. The gate stops the deployment for
whoever needs to deploy next, and the next person to deploy never chose to carry the failure.

This policy is a MUST because the deviation this policy forbids is the one that always looks
reasonable at the moment the deviation is taken. The reader encountered the failure on the way to
something else, did not cause the failure, and can say so accurately. Every step of that reasoning
is true, and the check is still failing after all of the reasoning. A policy at the SHOULD level
would be read as permitting exactly that reasoning. A SHOULD invites a recorded justification, and
"unrelated to this change" is always available as one.

This policy is enforced by convention and by review. Gate exit codes make a failing check visible
and stop the build or the deployment path. The test suite returns a non-zero exit code on failure.
Review checks that the reader acts on the verdict, which the gate itself cannot ensure.
