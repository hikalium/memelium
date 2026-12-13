# One judgement, one implementation, called from every site that needs it {#cd2e1de9-ffe4-4915-8106-f274647c3b59}

Level: SHOULD

This policy applies to every judgement, conversion or predicate that the machine is expected to
answer the same way at more than one site. It covers the code in this repository and the design
documents that record where such an answer lives. The test is whether two sites need the same
answer, whatever its type. A boolean predicate, a parse, a normalisation, a set membership, a path
derivation and an ordering are all in scope. Two neighbouring cases belong to other policies. If the
shared thing is the wording of a marker that one site composes and another matches, the case is
[must/marker-text-is-defined-by-a-constant-in-code](#efec4b7f-313c-45d6-886b-b821447138ba)'s. If the
question is only which module path an item that already has one implementation is reached through,
the case is [should/import-from-defining-module](#a15d6d7c-8a22-47f0-a840-157124790c44)'s. Two
more policies sit next to the storage-place case below.
[should/cross-task-separation-by-construction](#c0de451c-51ae-4f0c-99a4-410850b60c90) asks that a
path keep one task's material from another's reader, and this policy asks only that one module
build the path. [should/a-field-is-resolved-by-one-rule](#7fe51f6c-b979-45b3-af36-30731899172e)
asks what a path written in a declared field may mean, and this policy asks which module derives
a path that no field carries.

When two sites need the same answer, the deciding code SHOULD exist in one place, and every other
site SHOULD call it rather than work the answer out again.

- The single home is named for the question it answers, and it lives with the code that owns that
  question. Whether a task can use a tool, whether a task's auditor authorises a run and which spans
  of a line are inline code are such questions. Callers reach the home by that name.
- Whether a value keeps a promise is a judgement of this kind. A promise is a rule about which
  values a field may hold, and the judgement is in scope when more than one site writes the field
  or when a scan of the source guards its writers. A value that carries such a promise, such as a
  length that must come from a declared setting, SHOULD be a type whose fields are private and
  whose constructors are the only code that checks the promise. Every site that holds the type then
  holds a checked value, and no site checks it again. A value without such a promise stays a plain
  field, and this policy asks for no accessor on it.
- Where a stored value lives is a judgement of this kind too. The path and the file names of a
  storage place SHOULD be known only to the module that owns the place. Other modules SHOULD call
  the owner's operations, such as asking whether a round has finished or marking it finished, and
  SHOULD NOT build the path themselves.
- A second implementation that agrees today is still the defect, because the two are corrected
  separately. Someone finds a hole and fixes the copy in front of them. The other copy keeps
  answering the old way, and nothing records the disagreement.
- A design document that says where a judgement lives SHOULD name the single home, so that the next
  reader extends that home instead of writing a second one.
- Where a second implementation is kept on purpose, the two SHOULD be tied together by a test that
  runs both and asserts that they agree, and the reason SHOULD be recorded at the deviating site.

This policy exists because two implementations of one answer drift apart. The first two cases
below were measured failures. The next two show the same mechanism in a value and in a storage
place, and the last one shows a single home paying off.

- A prompt site re-derived the rule that the shell grant makes the run tool callable. The verify tip
  chose its follow-up command from the file extension and told the task to compile, while the
  executor's own answer for that task was no. A task that held only a device grant was sent to the
  run tool after every successful edit. The re-derivation is wrong in the other direction too,
  because a role can hold the shell grant and still not carry the run tool in its tool list. The
  correction removed the re-derivation, and the prompt site now calls the question the executor
  already asks, whether the task can use that tool.
- The two sides of one gate decided separately whether an auditor counts. The side that advertises
  the tool list and the side that refuses the call both have to know whether a task's auditor
  stands in for the shell grant. Answered twice, the pair drifted into advertising a run tool that
  was then denied, and the task spent steps on a tool it was told it had. Both sides now read the
  same determination.
- A promise about which value a field may hold was kept by a test that scans the source text for the
  sites that write the field. Such a scan can miss a site written in a slightly different form, and
  its parsing functions need upkeep of their own. A type with private fields makes the compiler
  refuse every other writer.
- The path of a storage place was built by many modules besides its owner, and each of them read
  and wrote the files on its own. A change to the layout of the place, or to how the owner opens
  its files, then meant rereading every one of those modules, and a module that was missed kept
  the old way.
- The same shape paid off where the implementation was already single. The emphasis check behind
  the documentation gate and the rewriter behind its fixer share one mask of the inline-code spans.
  Closing a hole in that mask once moved the check and the fixer together, where two masks would
  have left the fixer emitting files that the check still failed.

The cost is the code of the home itself. A type with a checking constructor, or an owner's operation
that a caller needs and the owner does not have yet, is written before the caller can use it. A
value with a promise that is loaded from a file needs a way of reading it that passes through the
checking constructor, so the reading code is written for it too. The
policy is filed as should/ rather than must/ because a second implementation is sometimes the
point. A test that pins deterministic behaviour by comparing the production path against a
deliberately simple reference implementation is worth nothing if it calls the code it is meant to
check. What is stated here is the default that such cases deviate from, with the agreement test and
the recorded reason that keep the deviation honest.

This policy is enforced by convention and review, with checks for the instances a machine can
decide. Instance tests compare an advertised tool list with the executor's gate. A hygiene check
with a shrink-only list fails when a module outside the list builds the path of a storage place
that another module owns. Design and plan review checks each claimed owner of a judgement against
the implementation. No scanner can tell a second implementation from an unrelated function, so the
rest remains review.
