# Check the worktree before large changes; prefer fine-grained commits {#e7716dc7-81ef-4e1a-a284-36cb4356614c}

Level: SHOULD
Scope: any agent (or a top-level assistant -- Claude sessions and their subagents) about to start a
substantial piece of work in a git repository -- refactors, reorganizations, multi-file features.

Before starting a large change, check the working tree state (`git status`). If uncommitted
changes are present that belong in a separate commit from the work about to start, commit them
first -- then proceed. Never let two unrelated campaigns interleave in the same dirty tree.

Commit granularity: fine-grained beats coarse -- small commits are easier to review, revert,
bisect, and cherry-pick. When unsure how to slice, choose the smaller commits, bounded below by
meaning: each commit stays one coherent unit of intent (don't split a single logical change into
fragments that can't stand alone).

Shared worktree: commit at every boundary, and keep the tree empty between them. When another
session may be working in the same tree, a finished unit of work is committed as soon as it is
finished, rather than accumulated and committed at the end. Do not stage and then move on to a long
piece of work -- staged-but-uncommitted files are as exposed as unstaged ones. Work a subagent
produced is committed when that subagent's step ends, not when the whole campaign does.
[must/stage-commits-by-explicit-path](#a9a973bb-1d21-490a-ab9a-4184a09b08fc) governs what your own
commit contains; this is the half that protects your work from someone else's.

Rationale for that half (measured). `622144c` and
`f1b6605` each swept another session's finished-but-uncommitted files into a commit
whose subject named none of them, via `git commit -a`. In the first, a large change to
the operator's dashboard page landed under the subject "finetune: 走行後の評価手順を
Section 13 として先に固定する"; `git log --grep` for the UI work does not find it, and reverting either
half now drags the other. Both fall inside the wall-clock during which two sessions were active at
once: the exposure is rare, and its rarity bounds neither the size of a swept change nor the work
of separating it afterwards.
[must/stage-commits-by-explicit-path](#a9a973bb-1d21-490a-ab9a-4184a09b08fc) already prohibits
`git commit -a`, but a prohibition binds only the session that reads it -- the exposure is removed
by not leaving the work in the tree.

Rationale (measured): an approved-but-uncommitted docs reorganization shared the crate
root and the host tooling with a scheduler feature that landed afterwards -- the
entangled tree then required hunk-level surgery to separate what one `git commit` per campaign
would have kept trivially apart.
Enforcement: self-review of version-control status before starting the change, committing what
belongs to the previous campaign; granularity is reviewed with the change itself.
