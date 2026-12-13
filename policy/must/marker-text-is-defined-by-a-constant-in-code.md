# Marker text is defined by a constant in code {#efec4b7f-313c-45d6-886b-b821447138ba}

Level: MUST

This policy applies to Rust source in the repository. This policy is about a pair of sites that
share one piece of text. One site is the producer, which composes the text. The other site is the
consumer, which recognizes the text. A pair is in scope when all three conditions below hold.

1. Code in the repository composes the text. That code is the producer.
2. Another site recognizes the text by matching a literal, and that site uses the match to choose
   a branch, to add to a count or to decide a verdict. That site is the consumer.
3. A disagreement between the two spellings raises no error, either when the code is compiled or
   when the code runs.

Where any one of the three conditions fails, this policy says nothing about the shared text. Two
cases are often mistaken for a case in scope. The first case is a judgment that is shared rather
than a wording, which
[should/one-implementation-per-judgement](#cd2e1de9-ffe4-4915-8106-f274647c3b59) governs. The
second case is a producer outside the repository, where there is no constant the two ends can
share, and [must/parse-only-the-format-you-asked-for](#4d6f3916-ec4c-45fa-95f1-44d1329d75f5)
governs the matching instead.

Within that scope the rules below hold.

- The literal MUST NOT be spelled out at the producing site and again at the consuming site.
- The literal MUST be defined once as a named constant.
- The constant MUST be held with the producer and MUST be named for what the constant marks.
- The producing site and the consuming site MUST read the text from the constant.
- The pair MUST include a test that renders the observation through the producing path and asserts
  that the consuming matcher recognizes the rendered text. A test that feeds the constant itself to
  the matcher proves nothing.

This policy MUST be cited only where the same three conditions hold. Writing "in the
spirit of
[must/marker-text-is-defined-by-a-constant-in-code](#efec4b7f-313c-45d6-886b-b821447138ba)" does
not apply this policy.

This policy exists because the failure is silent and the failure inverts a verdict. The consumer
stops recognizing the producer's wording, so a failure is counted as a success, and nothing
records that the match stopped working. A count that still matches the old wording of a rejection
long after the producer has moved on keeps counting failures as successes. A human reading the raw
log is the only thing that can see the wrong count. Review cannot keep two literals equal. The
two sites are usually in different files, and the reviewer of one file never reads the other file.

This policy is narrow because naming a string once has a price. The wording leaves the site where
the wording is read. A constant that faces a producer outside the repository claims a coupling that
is not there. Only a verdict that would otherwise invert in silence is worth that price. Nothing
else is. If the rule were applied more widely, the rule would cost the same, prevent nothing, and
hide the pairs that can really invert among many harmless citations.

This policy is enforced by code review at every new detection marker and by a rendering test on
the consuming side that uses real artifacts. Review checks that the producer and the consumer
share the marker constant. No scanner can tell a deliberate literal, a drifted copy and an
unrelated duplication apart. The rendering test covers the one pair the test was written for, and
the rest is left to review.
