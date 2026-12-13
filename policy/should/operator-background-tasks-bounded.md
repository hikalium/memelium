# Operator background tasks should be bounded and reaped {#ad87ba62-ff51-4ab6-9fe4-812e551359a8}

Level: SHOULD
Scope: ad-hoc host-side commands and background tasks that a top-level assistant launches to
drive or observe the system -- not the project's own code. Companion to
[should/no-unjustified-waits](#26de0c72-854f-496d-a280-187f805804f0), which covers the codebase.

A background wait/poll the operator starts SHOULD be able to terminate on its own, and SHOULD be
cleaned up. A task that is left unbounded or left running carries the recorded reason why, where
the next session that finds it can read it.

- Bound every wait. Do not launch an open-ended `until <cond>; do sleep N; done` in the background:
  if the condition never holds -- the event never lands, the peer died, a marker is misspelled, or
  the target session ends first -- it spins forever. Give it a hard bound (a max iteration count, a
  deadline, or an overall timeout) and exit on expiry with a loud message, not silent looping. (Real
  incident: such loops were left spinning as orphans across sessions when their awaited log markers
  never appeared, with nothing else in a position to end them.)
- Prefer not polling at all. If the work is something the harness already tracks, wait via the
  harness (it re-invokes on completion) instead of a hand-rolled sleep/grep loop.
- No side effects inside a poll loop. Keep control commands, builds and any state-changing command
  out of the loop body; run it once, before the loop. A mutating command in an unbounded loop is
  actively harmful -- a stray reload command inside an `until` loop once fired a reload on every
  iteration and wedged the scheduler.
- Reap what you start. When a background task is no longer needed, or the session is ending, stop it
  (`TaskStop`). An orphan from a prior session is stopped by PID only after its PID is confirmed to
  be one that the assistant's own session started. A task or process that another actor owns is
  not stopped on this policy, and the project's rule for other actors' work decides what happens to
  it. Do not leave orphaned background processes behind; they leak, and they outlive the purpose
  that started them.

Rationale: an unbounded background loop with no owner is a resource leak and, if it mutates state, a
hazard. Bounding plus reaping keeps operator tooling from accumulating stuck, purposeless processes.
The rule is a should/ rather than a must/ because a wait can have a reason to outlive the session,
such as a watch that the next session picks up, and the recorded reason is what lets that session
tell such a wait from a leak. Stopping only what the assistant's own session started costs the
check of the PID, and it keeps one session from killing the work of another.
Enforcement: self-review before launching a background task ("can this terminate on its own? who
stops it?") and a sweep for orphaned tasks at session boundaries.
