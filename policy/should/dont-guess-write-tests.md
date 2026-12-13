# Don't guess -- verify with a test or a direct observation {#bcdf2c79-9dc3-4a36-95cf-5ce5e6e83548}

Level: SHOULD
Scope: all work -- agent deliverables, the harness, and debugging. Companion to
[should/diagnose-by-isolation](#a7a2e027-0116-4944-868f-8894958ee7d8) (diagnose by isolation) and
[should/diagnose-llm-errors-as-missing-context](#7a48bdb2-2dde-4a17-b2a1-a51fbe19a059) (LLM errors
are usually missing context).

When you do not know why something behaves as it does, or whether a change actually works, do not
assert a cause or declare a fix from reasoning alone. Prove it.

- For logic, write a test. Pull the behaviour into a small pure function and add a `#[test]` that
  would fail without your fix and passes with it. Run it before claiming the fix works. Prove the
  "would fail" half by restoring the defect and watching the new test fail
  ([should/prove-a-new-test-by-restoring-the-defect](#dc51afe9-5766-44fa-87ed-170ea49f7d85)).
- When a unit test does not fit, make a direct observation: add a temporary probe/log or an
  assertion and read the actual value, rather than inferring it. Then act on what you saw.
- Verify the effect, not a proxy: a green build / exit 0 is not proof the behaviour is right
  (the canonical effect-verification rule is [should/verify-config-by-observed-effect](#3c9b12d0-b370-4b0d-bd8c-7f597ffb3749)).

A guessed root cause that "sounds right" burns cycles and ships bugs. Real case: a URL
query-parameter parse looked obviously correct, so its failure was blamed on stale binaries and
reload races round after round -- the query was actually stripped one layer upstream, and a unit
test on the parse alone would have shown it on the first try. When you catch yourself reasoning in
circles about "why is it still X", stop and write the test or print the value.

Rationale: empirical checks are faster and far more reliable than speculation, and a test left
behind guards the behaviour forever.
Enforcement: self-review -- before asserting a cause or a fix, ask "what did I actually run that
proves this?"; if the answer is "nothing", write the test first.
