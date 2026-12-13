# Check the channel before claiming absence or relying on current-state premises {#5b45b185-fcc4-4f98-8af3-7a844c696187}

Level: SHOULD

This policy applies to anyone deriving absence claims or current-state premises from logs,
instruments, static documents, seed files, prior decisions, or restricted environments -- human
operators, top-level assistants, subagents, and plan or design documents.

A claim of absence -- "X never fired", "X was never delivered", "zero occurrences" -- SHOULD
only be made after confirming the channel used for counting can actually observe X. Known blind
spots include log-command truncation, source digest truncation, narrow filters, and gauges that
sample a moment rather than a history. When a blind spot could swallow X, verify against the raw
payload (state files, tool response bodies, artifact files) before asserting the absence, and
name the channel checked so a reviewer can judge its reach.

The same channel discipline applies to premises about current mutable state -- live services,
host resources, active configurations, or external artifacts -- and to claims about the
repository itself. Static records such as documentation, seed configurations, past task logs,
and prior decisions reflect the state when they were written; they MAY seed a hypothesis, and
SHOULD NOT substitute for observing the live system or external source before committing to a
plan. Extending a prior decision to another target requires verifying that the reason behind
that decision still holds on the live system. When the current environment cannot reach the
target (for example, because a proxy blocks an external host or a remote machine is
unreachable), the observer SHOULD NOT guess; move or delegate the read-only observation to an
environment that can reach the target, and name the channel checked. For claims about the
repository ("no record of this"), search the documentation tree and policy corpus rather than
checking one directory listing. Exploratory notes MAY mark a tentative zero or unverified
premise explicitly as unverified.

This policy exists because channel limits -- truncation, staleness, or blocked access --
silently distort decisions when treated as facts. Log truncation once led an analysis to claim a
verdict never reached a model when the raw record carried it past the cut point; likewise,
relying on a stale seed comment, an outdated prior decision, or an unverified size guess steers
a plan toward the wrong host or resource. Checking a live or reachable channel costs one extra
read-only query or delegation step, which is small compared to acting on a false premise. This
policy complements
[should/read-logs-through-the-command-not-the-files](#fd25695f-ed33-428a-8f8a-9269826428f9)
(reading logs through the command is right while accounting for what the command hides) and sits
upstream of
[should/measure-window-preconditions-before-the-window](#09ecebe1-7fab-46af-b8ce-739ab2ac9a1c)
(this policy verifies that the observation channel sees current facts; that policy requires
checking branch-deciding preconditions before windows, costly work, or operator requests).

This policy is enforced by review of plans, analyses, and reports. Absence claims and
current-state premises that steer a plan name the channel checked, and reviewers reject premises
taken from stale documents, unverified prior decisions, or guesses across a blocked channel.
