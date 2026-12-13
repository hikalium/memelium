# Store a ledger in the same region as the work it records {#284c264c-901b-4a59-a7c4-d2d3e12b13ce}

Level: SHOULD
Scope: every ledger -- every record whose content is "this piece of work has already been handled":
a delivered marker, a dedupe set, a seen list, a cursor, a watermark, a done file. Sibling of
[should/reset-by-listing-what-survives](#2a5a765b-bbd4-4f20-af16-9cf7fbbac876) (write a reset as the
list of what survives): that policy governs how a boundary is written, this one governs the lifetime
that boundary then fixes for the ledger, because whichever region a ledger is stored in, the reset
of that region is when it dies. Neighbour of
[should/new-state-is-the-last-resort](#dd36234e-3ef3-4e0e-b5a2-6aa37e35cdf1) (new state is the last
resort), which asks whether the record should exist at all; this one starts after that question is
settled and asks only where it lives.

A ledger and the work it describes have one lifetime between them. A ledger SHOULD be stored in the
region its subject lives in, so that the two are destroyed together or survive together, and a
ledger that must outlive or underlive its subject SHOULD carry, at its own site, the reason it is
allowed to. A ledger shorter-lived than its subject makes the subject arrive as if it were new,
over and over.

Concretely, when a ledger exists or is being added:

- Store every ledger in the region its subject lives in. A record that work has already been handled
  belongs beside the work it describes: if the queued items survive the reset, keep the delivered
  marker with them; if the items are destroyed, destroy the marker in that sweep.
- Name both resets before you choose the path. Say which sweep destroys the subject and which sweep
  destroys the ledger; if the two answers are different sweeps, the ledger is in the wrong place,
  and the direction of the mismatch tells you which failure you bought -- repeated work when the
  ledger dies first, silently skipped work when the subject dies first.
- Write the reason on the ledger when it genuinely has to cross a region boundary -- a comment
  beside the path saying which reset it is expected to survive and why its subject's reset does not
  govern it. That note is the recorded should-level deviation, and it is what the next reader checks
  against.
- Prefer a ledger the subject already carries: a field in the record, a rename of the item itself, a
  move into a handled directory beside it. State that cannot be separated from its subject cannot
  outlive it either.
- Pin the boundary with a test: seed one item, record it as handled, run the reset the production
  path runs, and assert the item is not handled a second time (prove that test per
  [should/prove-a-new-test-by-restoring-the-defect](#dc51afe9-5766-44fa-87ed-170ea49f7d85) by
  running it against the current placement first).
- Grep the writers of both paths before trusting a run that repeats -- the code that writes the
  ledger and the code that wipes the region -- rather than recalling where either lives.

Rationale (measured on a bench sweep). The bench harness stored the ledger of already-delivered
answers under the task's work directory, which the harness deletes at the start of every trial. The
answers it records live in the task's pending directory under its state, which the harness keeps.
Putting the marker somewhere the agent can
write to was a defensible choice on its own; storing it one region away from its subject is what
made the answers survive while the record of having delivered them did not, so every queued answer
was re-delivered as a synthetic first step, trial after trial. Rows in every run took such a
re-delivery, the first repetition among them, so keeping only the first repetition does not rescue
the data; the counts and the shares are kept in the sweep's accounting. An expired question was
re-delivered into binds spread across the sweep's models --
a stale answer telling the model it had no permission to read, handed to models that were asked to
read a file.
The whole sweep, this path and the agent-side carry-over of
[should/reset-by-listing-what-survives](#2a5a765b-bbd4-4f20-af16-9cf7fbbac876) together, stopped
being a measurement of models.

Filed as should/ rather than must/ because a ledger that outlives its subject's region is right
where the occupant is continuous: on a live worker a marker that a question was already
answered should survive the recreation of a work directory, and a cursor into an append-only log
outlives every generation of the cache it feeds. What is defective is a lifetime nobody chose --
a ledger that landed in whichever directory was convenient and inherited that directory's reset.
This is the default such a placement is measured against, with the reason for any crossing kept
where a reviewer reads it.

Enforcement: convention at ledger creation and review of markers written under resettable regions.
No existing check relates ledger and subject paths, and a scanner cannot identify a ledger by
itself. Content tests do not establish address lifetime. A lifecycle test must seed an answer,
deliver it, reset the harness and assert that it is not delivered again. A source check comparing
marker locations with recreated directories would automate part of this review but is not an
existing guarantee.
