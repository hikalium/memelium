# Write a reset as the list of what survives {#2a5a765b-bbd4-4f20-af16-9cf7fbbac876}

Level: SHOULD
Scope: every boundary that promises a clean slate to whoever comes next -- a measured trial, a test
fixture, a reused agent, a recreated work directory, a cache generation. Sibling of
[should/store-a-ledger-with-the-work-it-records](#284c264c-901b-4a59-a7c4-d2d3e12b13ce) (store a
ledger in the same region as the work it records): this policy governs how the boundary is written,
that one governs the lifetime the boundary then fixes for a ledger -- a delivered marker, a dedupe
set, a seen list, a cursor -- stored on one side of it. Sibling of
[should/cross-task-separation-by-construction](#c0de451c-51ae-4f0c-99a4-410850b60c90) (cross-task
separation by construction): that policy governs what a reader is handed by a path built for a task
other than its own, this one governs what an occupant is handed by the previous occupant of the same
directory. Neighbour of
[should/attribute-the-cost-before-optimizing](#5c04ed58-ab04-413a-aebb-a7b5a8c2df3f), which controls
a performance measurement's confounders but says nothing about the state one repeated trial inherits
from the trial before it.

A reset SHOULD be written as a survivor list: destroy the whole region, then restore the entries a
named list says may cross. Enumerating what to delete instead puts the burden on the next person who
adds state somewhere near, and nothing in the tree tells them the list exists.

Concretely, when you build a boundary that promises a clean slate:

- Sweep and rebuild: remove the directory that holds the state, recreate it, and restore only the
  entries on the survivor list. State that somebody adds next month is then destroyed by default,
  which is the direction that fails safely.
- Write the survivor list at the reset itself, one entry per line, each with a one-line reason for
  why it may cross the boundary -- an affinity hint the next occupant needs, a counter the operator
  reads between runs. Those reasons are the recorded should-level deviations.
- Choose the home of new state so it lands inside the swept region by default, and give the entries
  that must cross a directory of their own. Two regions with plain names outlive one region with a
  growing exception list.
- Pin the boundary with a test: seed the region with a file no rule mentions, run the reset, assert
  the file is gone (prove that test per
  [should/prove-a-new-test-by-restoring-the-defect](#dc51afe9-5766-44fa-87ed-170ea49f7d85) by
  running it against the enumerating reset). State added later outside the survivor list then fails
  that test instead of quietly riding into the next occupant's turn.
- List every write under a shared workspace's root before trusting trials that repeat there -- grep
  the writers rather than recalling them -- and check each path against the survivor list. Whatever
  the first trial leaves behind is part of what the second trial measures.

Rationale (measured on a bench sweep). The bench harness reset an agent by naming the things to
delete -- a memory directory, a handful of marker files, a usage record, a summary -- and by
recreating the task's work directory. Everything else under the agent's state and the task's own
state crossed the trial boundary, and since an agent is
handed to whichever model the queue offers next, it crossed the model boundary too. The carry-over
paths were measured one by one. The record of the active file carried the previous trial's file
into the first prompt of the next one, under a note that says the full file is already in hand and
should not be read again: on the two tasks that leaked this way, the first repetition passed at a
markedly lower rate than the later ones, and the tasks with no leak were flat across repetitions.
Another task leaked at a comparable rate and its pass rate did not move, so no row says whether
its own leak mattered, which is why the sweep cannot be corrected after the fact either. The
heaviest of them ran the other way: the answers queued in the task's pending directory survived the
reset while the ledger recording their delivery did not, so they arrived again as new work every
trial -- that path is a ledger stored outside its subject's region, and its measurements are filed
with [should/store-a-ledger-with-the-work-it-records](#284c264c-901b-4a59-a7c4-d2d3e12b13ce). The
agent's lifetime counter of uncommitted changes was never reset by a bench task, because none of
them commit, and it put "N code changes since your last commit" into the prompt at a fixed cadence;
most of the rows that carried that tip fired before the trial's own landed changes had reached that
cadence. Every row of that sweep, and the fleet time behind it, stopped being a measurement of
models -- the share of it the ledger path carries is broken out in
[should/store-a-ledger-with-the-work-it-records](#284c264c-901b-4a59-a7c4-d2d3e12b13ce) -- and the
only route left is to fix the boundary and re-run, at the cost of a full sweep on the whole fleet.

Filed as should/ rather than must/ because carry-over is correct where the occupant is continuous:
on a live worker the counter really is the number of uncommitted changes, and a queued answer
really is one that task is still waiting for. What is defective is a boundary that announces a clean
slate and does not deliver one. This is the default such a boundary is measured against, with the
survivor list and its reasons kept where a reviewer can read them.

Enforcement: convention at clean-room construction and review of state added under a resettable
region. Reset tests seed unknown old entries, check that only declared survivors remain and reject
initialization when old data cannot be removed. Existing boundaries that delete only named paths
still let unknown state cross into the next occupant. A scanner cannot distinguish a reset from
an unrelated deletion, so the survivor list and its reasons remain review territory.
