# Cross-task separation is a property of the path, not of the caller {#c0de451c-51ae-4f0c-99a4-410850b60c90}

Level: SHOULD
Scope: every path that delivers material to a reader in a system that runs several tasks side by
side -- a prompt block, a tool observation, a cache, a shared store, a mailbox, a log, a grant that
widens read scope -- and every design or plan that adds one or changes one. A rule that confines
the write direction and a rule that binds authority to the task do not cover what a reader is
handed by a path the harness itself builds; this policy does.

The material that reaches a reader SHOULD be only material of the task that reader is bound to,
and that SHOULD follow from how the path is built -- the destination derived from the reader's own
task, the source confined to the caller's own working area -- rather than from a rule the caller
is asked to obey, or from the fact that no current call site passes anything else. A path whose
separation holds only by convention is one call site away from leaking.

Deliberate cross-task paths may exist and are permitted. Each SHOULD be enumerated by name,
bounded in content where the path is built, and carry a recorded reason -- the usual should-level
deviation.

Classify information by what the input carries, never by what it consulted. A request that reads
no task file is not thereby free of task data: the arguments, the question text and the attached
content are themselves the task's. Every split between shared and per-task, generic and specific,
cacheable and not, SHOULD be decided on that basis.

Rationale: a help-desk question channel -- the agent asks the operator, the answer comes back --
was being designed with two cache layers, one shared for generic questions and one per task, the
split made by what the question consulted. Two layers are dangerous, because each task's specifics
leak into the question text itself, so effectively every question has to be treated as
task-specific. That misclassification is not particular to the help desk, which is why the rule is
stated over paths in general: a survey of a running system finds the same shape wherever authority
is correctly bound to the task and the material is not.

Filed as should/ rather than must/ because deliberate cross-task paths are part of a shipped
design, so an unconditional prohibition would be violated by construction on day one. What is
stated here is the strong default those paths deviate from, with their reasons recorded.

Enforcement: convention; a leak inspection of every tool observation, and a review of every plan
that adds or changes such a path, asking of each whether the separation is built into the path or
merely expected of the caller.
