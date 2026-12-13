# Update a contract's tests in the same change that alters the contract {#b5b2ec75-ce28-4770-913a-c351945fca9f}

Level: MUST

This policy applies to any change to an interface contract. Examples of an interface contract are a
protocol, a data format, an API shape, and the rules for what input is valid or accepted. A change
is a contract change when a party outside the changed code can observe the difference. The outside
party may be another module, another process, a stored file, a prompt, or a human-facing format. The
difference is observable when that party would read, write or validate differently against the new
shape than against the old shape. A change that leaves every observable input and output of the unit
unchanged is an internal refactor, and an internal refactor is out of scope here. The suite of an
internal refactor still has to pass, and that duty comes from the policy
[must/a-failing-check-must-be-fixed-whether-or-not-it-is-yours](#729999c7-c0b7-45a4-8782-b69360b79772).
The tests of an internal refactor are judged by the policy
[should/what-makes-a-good-test](#c40d7915-75e6-46d4-809b-cc5d5dee6b38). A migration staged over
several changes is judged one change at a time, and each step is in scope for the part of the
contract the step alters.

When an interface contract changes, every test and fixture that exercises the contract MUST be
updated in the same change, so that the suite exercises the new contract and nothing else.
Updating includes writing tests that did not exist before. A change that only adds to a contract,
such as a new optional field, still MUST bring a test for the added part, even though every
existing test keeps passing untouched. Tests are part of the contract, not an afterthought.

The change is incomplete in two cases. The first case is a suite left failing. The second case is
a suite that passes while still exercising the old contract. A failing regression suite detects
nothing. The author MUST repair the suite or revert the change, and MUST NOT leave the suite as
the suite stands.

This policy exists because a contract change that ships without its tests leaves the suite
failing, or leaves the suite passing against a contract that no longer exists. A failing suite
then masks every unrelated regression that lands afterwards, and nobody is told. A suite that
passes against a retired contract certifies nothing at all. The cost is that the change grows to
every test and fixture the contract reaches, in files the author may never have opened, and the
author pays that cost before the change is called done. This policy accepts that cost because a
suite that can be left behind stops being evidence.

This policy is enforced by the test suite and by review. The test suite runs in every full gate,
so a suite left failing blocks deployment. Review covers the other half, which is a suite that
keeps passing while exercising a retired contract. Examples of that state are a fixture still
holding the old format, a stub that still answers in the old shape, and added behavior that no
assertion names. No test runner can detect any of the three, because every test in the suite
reports success.
