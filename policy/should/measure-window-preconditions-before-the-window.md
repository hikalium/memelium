# Measure window and branching preconditions before the window, costly work, or operator requests {#09ecebe1-7fab-46af-b8ce-739ab2ac9a1c}

Level: SHOULD

This policy applies to every procedure, execution plan, remote delegation, or operator request
that opens an outage window, disturbs a running service, moves live data, commits substantial
compute, disk, or network resources, or asks a human operator to act or grant permission.

Before taking such an action, the actor SHOULD verify against the live system -- using a
read-only check or a minimal low-impact probe -- the preconditions that determine plan branches,
including whether the action or operator request is needed at all, whether a permission-free
alternative meets the goal, which target, order, and parameters apply, and whether each command
works on the target host. The actor SHOULD finalize the plan from those observed results before
committing heavy resources or interrupting the operator, and SHOULD NOT bundle discovery and
costly execution into one delegation when execution depends on unverified branching premises.

- A command that has never run on the target host is unverified, even if added by review; verify
  its precondition before running the procedure, because review cannot execute.
- A precondition that cannot be verified beforehand SHOULD be recorded as unmeasurable alongside
  the safe fallback if it turns out false.
- When executing a plan or delegation whose branching premises were not verified live, the actor
  SHOULD check them before the costly or operator-interrupting step, and handle any failed
  premise under [should/observation-is-for-action](#8f7919e9-b313-4b76-8cf9-6038ab39d979).

This policy exists because acting on unverified premises turns cheap checks into outages, wasted
resources, or avoidable operator interruptions. In a live-tree migration, a reviewed procedure
stopped services before discovering that `systemctl mask` failed on units under
`/etc/systemd/system/`, even though a single read-only `systemctl show -p FragmentPath` call
could have read the paths beforehand. The same failure occurs when heavy transfers start before
a minimal compatibility probe, or when an agent asks an operator to grant access that already
exists or to interrupt another workload when an idle equivalent host is available. Verifying
branch-deciding preconditions costs one cheap check or round trip, which is small compared to
mid-run rollbacks or operator interruptions; limiting verification to premises that can change
whether, where, or in what order to act keeps checking bounded. Sibling policies cover adjacent
boundaries. [should/check-the-channel-before-claiming-absence](#5b45b185-fcc4-4f98-8af3-7a844c696187)
verifies that the observation channel sees current facts,
[should/observation-is-for-action](#8f7919e9-b313-4b76-8cf9-6038ab39d979) stops observation once
the next decision is settled and requires replanning when a premise breaks,
[should/dont-guess-write-tests](#bcdf2c79-9dc3-4a36-95cf-5ce5e6e83548) proves code behavior with
tests, and [should/gate-verdicts-need-explicit-exit-codes](#a0d42534-3eb7-4583-9cb9-a2320c26a3d1)
verifies that a gate fails on purpose.

This policy is enforced by review of procedures, execution plans, delegations, and operator
requests before they run, paired with mechanical checks where a project validates required
verification evidence on operator requests.
