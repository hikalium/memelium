# Parse only the format the specification defines {#4d6f3916-ec4c-45fa-95f1-44d1329d75f5}

Level: MUST

This policy applies to every parser of input whose format a specification defines, and to its
tests. A specification is any contract that defines a format, such as a wire protocol, a file
format, or the answer format a prompt asks a model for.

A parser MUST parse only the tokens and structure that the specification defines. It MUST NOT rely
on conventions outside the specification, such as styling or layout habits.

Parser tests MUST be written to verify that the parser satisfies the specification necessarily and
sufficiently: the parser accepts conforming input, and does not accept input outside the
specification as valid. A test that asserts the parser accepts an input outside the specification
MUST NOT be written, even when the current implementation accepts that input contrary to the
specification. Feeding an input outside the specification to verify that it is rejected or passed
on unparsed is allowed.

This policy exists because tests verify conformance to the specification, not current behavior. A
parser that relies on conventions outside the specification can misparse conforming input, and
tests that ratify nonconforming acceptance hide drift from the specification.

This policy is enforced by code review that compares the parser and its test expectations with the
specification.
