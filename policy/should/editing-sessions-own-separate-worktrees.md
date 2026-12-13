# Editing sessions own separate worktrees and validation state {#c82fdaa7-1192-44db-8451-cf3d0ec571e6}

Level: SHOULD
Scope: development sessions -- human, Claude, Codex or any other editing agent -- that work on
one repository concurrently, and the validation and deployment tooling of that repository.

Each editing session SHOULD own a dedicated Git worktree and branch. Source, documentation and
policy edits belong there. Sessions SHOULD NOT edit, switch, stash, reset or clean another session's
checkout. Shared repository config and refs require coordination even when file trees are separate.

Routine validation SHOULD run against the session's own checkout, with checkout-specific build
artifacts, run-specific temporary state and logs, bounded commands, and explicit failures. Fixture
Git commands SHOULD stop discovery before an enclosing repository. Separate worktrees SHOULD be
able to validate concurrently without installing a binary, reloading services or changing live
state.

One designated owner SHOULD integrate reviewed commits into the primary main checkout and deploy
them serially. Integration uses rebase or cherry-pick; it does not create merge commits or rewrite
published history ([must/never-rewrite-history-others-hold](#d981fa8a-3276-47f2-a184-f805af354bee)).
A deployment SHOULD reject a linked worktree, a non-main branch, a dirty source tree or a revision
changed during the build, and publish the binary atomically. Deployment and live system tests
SHOULD exclude each other across checkouts. A live test requires explicit live scope and the
operator's authorization for its effects; a worktree does not give it a private runtime.

An experiment on the live system SHOULD be held under one owner for the entire setup, measurement
and restoration, and a session that finds the live system held by another owner lets that owner
release it. Deleting a lock or killing another owner is not an acquisition mechanism. After an
interruption, inspect outstanding effects before starting a new experiment; a local timeout does
not undo remote work.

Rationale: Git worktrees separate files and indexes, but the installed binary, the running
services, the live state, the model configuration and the Git common directory remain shared, so
two editors in one checkout conflict and two experiments on one live system corrupt each other's
measurements. Isolation must cover the verification path as well as the editor: a validation that
inherits a caller's build settings while installing a hardcoded artifact, or a temporary Git
fixture nested in a checkout, reaches past the session that ran it.

Enforcement: convention for checkout ownership, integration and authorization; the project's
validation tooling implements isolated checks, source guards and the live lock.
