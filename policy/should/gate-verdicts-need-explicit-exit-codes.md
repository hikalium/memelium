# Gate verdicts must come from explicit per-step exit codes, never through a pipe {#a0d42534-3eb7-4583-9cb9-a2320c26a3d1}

Level: SHOULD
Scope: every verdict that gates a consequential action -- committing, deploying, marking a check
green, proceeding past a checkpoint -- wherever the verdict crosses a boundary: a CI step, a
deploy-build step, the exit code a checker returns to its caller, an ad-hoc command an operator or
an assistant runs, an agent's `run`. It also reaches every watcher whose silence is read as
information: a monitoring grep, an alert, a completion notifier. Companion to
[should/verify-config-by-observed-effect](#3c9b12d0-b370-4b0d-bd8c-7f597ffb3749) (verify by observed
effect) and the general rule "verify the effect, not the exit code" -- this is its inverse trap: an
exit code that never reaches the judge.

A pipeline's exit status is the last command's, so `checker | tail` (or `| grep`, `| head`)
returns the filter's success and silently swallows the checker's failure. A gate built that way
approves red results.

- In shell that is not checked into this repository -- an ad-hoc command, an agent's `run` --
  capture each step's status explicitly (`cmd > log 2>&1; status=$?`) and judge on `status`, or
  enable `set -o pipefail` for the chain. Filter the output from the saved log, not inline. Where
  the project bans shell control flow in checked-in code, the sequencing those spellings need is
  not available inside the repository: there each step is issued from the implementation language
  as one command, and the branch is taken on the status that command returned.
- After building a gate, make it fail once on purpose and confirm it actually blocks -- a gate
  that has never been seen red is unverified.
- The same holds for a watcher before its silence is trusted. Trigger the condition once and
  confirm it fires. A watcher that never fires and a condition that never occurred are
  indistinguishable, so an unproven watcher makes every absence claim drawn from it worthless
  ([should/check-the-channel-before-claiming-absence](#5b45b185-fcc4-4f98-8af3-7a844c696187)). Do
  not discard stderr while proving it -- a discarded error is how a watcher wired to a flag that
  does not exist stays silent.

Rationale (measured): during a crate split,
`cargo clippy -- -D warnings | tail -2 && git commit` produced a commit while clippy was red --
the pipe returned `tail`'s 0. The defect was caught before push and repaired by amend, but only
by accident of reading the output.

Rationale for the watcher half (measured): a monitoring grep for a steer marker was built on a
flag of the log command that does not exist, with stderr discarded, so it ran
the whole watch without ever firing and its silence was read as "the event has not happened".
Notifier commands of the shape `timeout ...; echo $?` reported success unconditionally, because the
reported status belonged to `echo` rather than to the watched command. Both are this policy's own
trap in a different costume: the status never reaches the judge.

Enforcement: review of every verdict-bearing CI, build and checker step and of any watcher whose
silence will be reported as a finding.
