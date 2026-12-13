# Never rewrite history that the default branch carries or that others build on {#d981fa8a-3276-47f2-a184-f805af354bee}

Level: MUST

This policy applies to history that other people hold. The default branch is the branch a project
publishes as the current history, and the branch is usually named `main`. Two kinds of history are
in scope.

1. Every commit reachable from the default branch.
2. Every commit on a branch, pushed or local, that another person or another process has taken as
   a base.

A branch that only proposes work is outside this policy while the branch remains a proposal. A
proposal branch is a branch pushed for review, with none of its commits reachable from the default
branch and with nobody else building on the branch.

History that the default branch carries is immutable and MUST NOT be rewritten.

- `git push --force` and `git push --force-with-lease` MUST NOT be run against the default branch.
  An amended, rebased, or reset commit that the default branch already reaches MUST NOT be pushed.
- A mistake in a commit that the default branch carries MUST be corrected with a new forward commit
  or with `git revert`, never by rewriting.
- A proposal branch MAY be rebased onto its base and force-pushed by whoever owns the branch, until
  the branch's commits land in the default branch. Such a push MUST use `--force-with-lease`. The
  option `--force-with-lease` refuses the overwrite when the remote has moved, so a concurrent push
  is noticed instead of destroyed.
- A branch someone else has taken as a base MUST get the protection the default branch gets. Once
  another person or process builds on a branch, the branch has stopped being only a proposal.
- Taking a branch as a base MUST be made visible to the owner of the branch. A party that builds on
  someone else's branch MUST push the derived branch to the remote, or name the base in a shared
  process, or tell the owner. The owner then decides against what the owner can see. A dependency
  that was never made visible does not hold the owner back.

This policy exists because rewriting history that others hold is destructive. Every clone,
worktree, checkout and CI reference to a rewritten commit breaks. The broken reference gives no
sign of what the reference used to name. The default branch is the history everyone holds, so
nothing the default branch carries may be rewritten. A forward commit costs nothing and keeps the
record truthful. The policy
[must/delete-superseded-docs](#9fe3498f-9b37-4ac0-b1f5-0498ef04d7c1) rests on the same split. The
tree is the current truth, and git is the record that is never changed. A proposal branch is held
by its author alone. A linear history also reads better at review time than a merge commit
whose only purpose is to bring in the newer base. So for a proposal branch rewriting is allowed,
because nobody else holds the history and a linear history is easier to review.

This policy is enforced by review at the push site. A standing permission that lets an assistant
commit and push without a per-action approval does not loosen this rule. The remote may or may not
carry a branch protection rule, and this policy holds either way. Whoever runs the push carries the
responsibility for keeping this rule.
