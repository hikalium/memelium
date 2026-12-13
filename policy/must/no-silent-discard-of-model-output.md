# Never silently discard model output on a format mismatch {#1c57723a-675a-4713-bc76-959bb1e30e6b}

Level: MUST

This policy applies to every harness site that machine-reads the output of a language model. Such
sites are tool-call parsers, body and fence handling, the readers of an evaluator's answer, and any
future consumer of generated text. A site is in scope when the site checks model output against an
expected shape and can decide that the output does not match. Every such site is in scope, whether
the site is new or old.

A parser of model output MUST NOT let content vanish because the content failed to parse. When
the output does not match the expected shape, the site MUST do one of the following two things.

- The first option is to fail open. Failing open means passing the raw text through to the
  downstream consumer unmodified. The text is marked as unparsed if the distinction matters.
- The second option is to reject visibly. Rejecting visibly means emitting an explicit rejection
  the model can see, such as a tool-response message naming what was expected, plus a log event.
  The miss is then observable and countable.

Which option a site takes follows who reads the output next. Where the model reads the result and
can produce the output again, the site MUST reject visibly, because only a rejection the model
sees can lead to a repair. Where the text is on the way to a person or to storage, and no further
attempt is possible, the site MUST fail open, because the text itself is the value. A consumer
that can receive unparsed text MUST handle that text without failing.

Adding a new path where a parse failure quietly produces an empty result is a policy violation,
however unlikely the mismatch seems. A parser site MUST name this policy in a comment at the
branch that handles the mismatch. The comment MUST use the path-free reference form, which is the
policy identifier followed by the UUID anchor
([must/docs-design-plan-split](#cc26dcfb-b6ea-420c-9a37-e63f3006f4fb)). The tests for a parser
site MUST include a case that feeds input which does not conform. That case MUST assert that the
content survives, when the site fails open, or that the rejection is explicit, when the site
rejects.

This policy exists because the same defect is introduced independently wherever a parser has a quiet
failure path. Each such path is written on its own and looks harmless on its own. The mechanism
runs in the same order every time. The model produces intact content. The parser's shape check
fails on a detail. The content is dropped and the result is empty. The consumer downstream reads
an empty result as nothing to report and continues. The one actor who could repair the mismatch
is the model, and the model is the one actor not told that anything was rejected. So the model
repeats the attempt or moves on without the content. The loss is found only when a human reads
the output against the transcript, and that reading is the expensive part. A visible rejection is
recovered in one step, while a quiet empty result cannot be told apart from a real "nothing to
report". The repair is also the same every time. The repair is to fail open or to reject visibly.

This policy is enforced by code review and by the tests each parser site carries. Review reads the
branch that handles a mismatch and checks that the branch either passes the text through or emits
a rejection the model can see. Review also checks that the comment at that branch names this
policy, and that the test with nonconforming input exists and asserts the surviving content or the
explicit rejection.
