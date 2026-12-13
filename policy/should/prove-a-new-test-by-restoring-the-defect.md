# A test added with a fix is proven by restoring the defect and watching the test fail {#dc51afe9-5766-44fa-87ed-170ea49f7d85}

Level: SHOULD
Scope: every change that reports "a test was added" or "a test was strengthened" -- Rust tests in
this repository, agent-produced tests, and the review of either. Sibling of
[should/what-makes-a-good-test](#c40d7915-75e6-46d4-809b-cc5d5dee6b38) (what makes a good test):
that policy governs the properties of the test's text -- behaviour-level, clear failure,
deterministic, honest; this one governs the experiment that proves this particular test bites this
particular defect. It is also the missing run in
[should/dont-guess-write-tests](#bcdf2c79-9dc3-4a36-95cf-5ce5e6e83548), which asks for a test that
"would fail without your fix", and the generalization of
[should/gate-verdicts-need-explicit-exit-codes](#a0d42534-3eb7-4583-9cb9-a2320c26a3d1)'s "make the
gate fail once on purpose" from shell gate chains to unit tests. Distinct from
[should/probe-with-the-request-the-production-caller-builds](#6fcab5d2-cb47-4785-9f59-10aaa88568d6)
(probe with the request the production caller builds): that policy governs the request a diagnosis
sends into a running service, where the subject is live and the code is the probe; this one governs
the code a test is run against, where the subject is the tree and the experiment is a revert.

"This test would have caught it" is a prediction. Before a repair is reported as done, put the
production code back into the shape that carried the defect, run the new test against it, and read
the failure. Carry the result with the fix: which line was restored, and which assertion went red.
Stated as a rule: a test added with a fix SHOULD be run once against the code as it stood before the
fix, and the result of that run SHOULD travel with the repair.

Concretely, when a fix adds a test:

- Restore the defect in the narrowest way that reproduces it -- put back the old accessor, restore
  the deleted line, remove the call you added -- then run the new test against that tree and read
  the failure message. Put the fix back and confirm green again.
- Seed every value the assertion reads so that the defective code and the repaired code would write
  different answers. Checking a counter for "0" when 0 is also the `unwrap_or` default asserts
  nothing, because both sides write it; if the behaviour under test really is "the counter returns
  to its default", start it from a non-default value so the return is what the assertion sees.
- Build the fixture that lets the restored defect reach the assertion. A guard that runs only for
  loop Rust tasks needs a loop Rust task fixture; through an ordinary fixture the entire guard can
  be deleted with the suite still green.
- Enter through the production entry point and observe what the harness actually emits (a fake bus
  where the execution is bus-mediated), so that deleting a call site turns the test
  red. A test that calls the inner function directly survives the removal of its only caller.
- Write expected values as literals. Deriving them from the same helper the test guards moves both
  sides together when that helper breaks, so the restored defect stays green.
- Repeat the experiment once per mechanism the finding names. One restored defect proves one
  mechanism; a finding that names four bookkeeping paths needs four runs, or the unproven ones ship
  under the word "fixed".
- Record the experiment where the repair is reported -- commit message, review verdict, task note --
  in the form "reverted X, test Y failed with Z". Leave the reason beside any fixture whose shape
  exists only to make that failure reachable.
- Treat a test that stays green against the restored defect as an unfinished repair: strengthen the
  assertion or the fixture until it fails, and report the test as added only then.
- Check that the test was registered at all: after adding N tests, the number the runner reports
  SHOULD have grown by N, and each new name SHOULD appear in the run list exactly once. The
  restore-the-defect experiment proves that a test bites; it does not prove the runner is running
  it, and it says nothing about the tests standing next to it. Measured: a new test
  inserted directly after an existing `#[test]` took that attribute for itself. The neighbour
  dropped out of the run and the new test was registered twice -- the count of `#[test]` lines was
  unchanged, the count of `fn` was unchanged, and `cargo test` stayed green. The only visible trace
  was the same name appearing on two lines of the run list. Counting the attribute lines is not a
  substitute for reading the runner's list: a fixture that holds a `#[test]` inside a string
  literal that is a Rust source sample makes a grep for the attribute count more lines than the
  runner registers tests, and that gap is not by itself evidence that anything is wrong.

Rationale (measured while repairing the findings of a source audit). Consecutive repairs were
stopped in review, each time because the reviewer broke the production code and the
newly added tests stayed green. An assertion of "0" on the count of edits since the last build held
against the defective code, because the counter is rewritten unconditionally from an `unwrap_or(0)`
default and the fixture started it at 0. Turning the full gate off -- running no fmt, no clippy and
no tests at all -- left the whole suite green, because the fixture was not a loop Rust task.
Deleting the entire call that applies a green gate to the agent left it green too: the one call
site had no test. Reverting every consumer of a command accessor outside its owning module to
the raw string read that caused the defect left it green. A trial-wipe test asserted `is_dir()` on
a directory the wipe never removes, so the fixture decided the verdict; another
asserted the names in a directory the test itself deleted before the wipe and re-seeded afterwards.
None of the `#[test]` functions the tree already carried moved either. Two of the
bookkeeping paths the audit had named were thus left with no guard at all; without these runs the
only remaining trace would have been a
document saying they were fixed, and the next person to break them would have seen green.

Filed as should/ rather than must/ because some tests guard behaviour that never had a broken
shape -- the first test of a new feature has no defect to restore. There the deviation is recorded
at the test: name what was varied instead (a value flipped, a branch removed), and say that the
variation was run.

Enforcement: convention at repair and review time, with the observed failure recorded in the
commit and review verdict. Test-count regression checks detect deleted tests but do not show
whether a test detects its defect. Review compares weaker fixtures with the production consumer
path. A runner that restores each changed hunk and reports new tests that stay green would automate
more of this check; until such a runner exists, that part remains manual.
