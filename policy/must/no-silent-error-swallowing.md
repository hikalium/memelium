# Never swallow a Result's error {#42cfc211-5c2b-465f-860e-03d9194e27c1}

Level: MUST NOT

This policy applies to all Rust source in the repository. A case is in scope when code holds a
`Result` and lets the error side of the `Result` go without leaving any trace. This policy is a
companion to
[must/no-silent-discard-of-model-output](#1c57723a-675a-4713-bc76-959bb1e30e6b). The companion
policy governs content that failed to parse. This policy governs a failure the code was explicitly
told about and dropped.

A `Result`'s error MUST NOT be discarded silently. The forms below are all silent discards.

- The statement `EXPR.ok();` turns the error into `None` and drops the `None`.
- The statement `let _ = EXPR;` drops the whole `Result`, error and all.
- A fallback that substitutes a value without regard to the error, such as `unwrap_or_default()`
  where the absence of the real value changes what the code then does, hides the failure behind a
  value that looks ordinary.

A silent discard leaves no trace in any log, gauge, or return value. The code MUST do one of the
following three things instead.

- The code propagates the error with `?` and lets the caller decide.
- The code handles the error at the site. Handling means branching on the error, reporting the
  error, or falling back deliberately. A fallback is deliberate when the substituted value is the
  right answer for the case at hand, and not merely the value that compiles. A deliberate fallback
  says in a comment why the substituted value is right.
- If the failure is genuinely ignorable, the code logs the failure through a helper that records a
  best-effort failure together with what was attempted. The helper takes the description of what
  was attempted and the failing result, and writes both. The failure is then recorded instead of
  erased. The name of that helper is recorded in the project's enforcement table, in the entry for
  this policy.

Binding the value (`let x = foo.ok();`) is an allowed conversion from `Result` to `Option`, not a
swallow, as long as the `None` case is then handled. The `None` case is handled when the control
flow of the code depends on it. Examples are a `match`, an `if let`, an early return, and a
combinator such as `map_or` that supplies the other branch. Carrying the `None` onward untouched,
so that the absence is silently treated as an ordinary value, is not handling.

This policy exists because a dropped error cannot be told apart from success. The system keeps
running on a state nobody chose, and the first visible symptom appears far from the cause. The
silence is the same costly silence that
[must/no-silent-discard-of-model-output](#1c57723a-675a-4713-bc76-959bb1e30e6b) prevents for model
output, but one layer lower in the code.

This policy is enforced by a source test and by review. The source test scans the Rust sources the
project's enforcement table names, after blanking comments and string literals, and reports the bare
`EXPR.ok();` statement. Rust sources outside the named set are review territory. The source test
tells such a bare discard from a bound conversion, and the test reads existing sites as readily as
new ones. The other silent forms are review territory. Review covers `let _ = EXPR;` on a `Result`,
a fallback that hides a failure, and whether the `None` case of a bound conversion is handled.
