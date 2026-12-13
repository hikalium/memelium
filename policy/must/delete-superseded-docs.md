# The working tree holds only what is true now -- delete what a change supersedes {#9fe3498f-9b37-4ac0-b1f5-0498ef04d7c1}

Level: MUST

This policy applies to everything checked into the working tree: prose, code comments, data files,
configuration and the policy corpus. The prose in scope is the top-level design document, the
documentation tree and the plan files. A data file is in scope too, such as the data behind a
figure or a graph and a copy of a configuration. The test for whether an item is in scope is
whether the item describes the system, its work or its data, whether it describes them as they are
now or as they were. An item marked "historical" or commented out therefore stays in scope. An input
that a test or a benchmark reads, such as a fixture that imitates an old format or a golden file,
fails this test while a test reads it, because the item is input to that test and not a description;
once no test reads it, the item describes the system as it was and is in scope. The git history is
outside this policy. A dated analysis record is outside this policy for the same reason the git
history is. Such a record carries the date of the moment it records, describes that one moment, and
the moment does not stop having happened. A copy of removed items is not an analysis record,
whatever date it carries. A TODO marker for future work does not describe the present and is outside
this policy, as the paragraph on code comments below says.

The working tree MUST hold only what is true of the current tree. When a design, a behavior or a
set of data changes, the change MUST delete what it supersedes from the working tree in the same
change. Deleted data, a past state and a description that no longer holds MUST NOT be kept. They
MUST NOT be marked "superseded", "historical" or "deprecated", and they MUST NOT be commented out.
A record of what was removed MUST NOT be added to the tree in place of the removed item. Git keeps
every past version of the tree. The past of data whose live copy lives outside the tree belongs to
the system that holds that live copy, not to the tree.

- A completed or superseded plan file MUST be deleted. The plan file MUST NOT be retained as a
  record. The commands `git log` and `git show` are the record.
- A description or a data file MUST be replaced rather than accumulated. When something changes,
  the item MUST be edited in place to the current truth. If a whole file is obsolete, the file MUST
  be removed.

Code comments follow the same rule. Every comment, except a TODO marker for future work, MUST
describe the present. The present means the current behavior, the constraints on the current
behavior, and the distilled facts that justify the current behavior. A measurement result is such a
fact. A chronicle is not such a fact. An example of a fact is a comment saying that the buffer is
sized to the longest line the reader accepts. An example of a chronicle is a comment saying that
the buffer was made larger after the earlier size overflowed. Comments MUST NOT narrate provenance
or change history. Examples of such narration are "replaces the old X", "was previously ..." and
"moved from ...". Such narration describes the diff, not the code, and git already records the
diff. When behavior changes, the comment MUST be rewritten in the present tense, and what no
longer applies MUST be deleted.

A retired policy is the one exception. Deleting a policy file from either root outright would leave
every reference to the UUID anchor of the file pointing at nothing, and a reader would have no way
to learn where the rule went. A retired policy therefore MUST keep its file and its UUID anchor. The
file MUST be renamed to `<root>/<level>/<slug>-obsoleted.md`, where `<root>` is `policy/` or
`project_policy/`. The level directory does not change, so `<level>` is the directory the policy
already sat in. The retirement is then visible in the file name and in the title that the policy
tools print. The file MUST begin with the retirement line, and the UUID anchor of the retired policy
MUST appear at the end of that line in the format ` {#<uuid>}`. Following this line, the file MUST
contain nothing but references to the policies the rule moved into. The references use the UUID
anchor form, and a blank line between references is allowed.
A rule that was withdrawn outright leaves no reference behind. The old body MUST be deleted like any
other superseded text. What remains is a redirect, not a description.

The whole file has the shape below.

```
This policy is obsoleted. Remove reference to this policy. {#the UUID of the retired policy}
[the level and slug of the successor](#the UUID anchor of the successor)
```

The change that retires the policy MUST repoint every reference inside the tree at the same time,
because the policy gate rejects a surviving reference to a retired policy. The stub is there for
the references that live outside the tree. Examples of such a reference are a note in another
checkout, a message that was already sent, and a record kept outside version control. A reader who
arrives through such a reference MUST repoint the reference, and the stub then stops being read.
The stub is the only place in the tree where a superseded artifact is kept instead of removed.

This policy exists because the working tree is a gauge of the current state, and the past lives in
git. Git preserves every past version, so nothing is lost by deleting an item from the tree. A
reader, whether a person or an agent, has to be able to trust that what the tree says is what is
true now. A stale item is not mere clutter. An agent that reads a superseded mechanism may build
the superseded mechanism or reason from the superseded mechanism, and an agent that reads removed
data kept beside the live data may treat the removed data as live work. The stale item is what led
the agent there. Prose and data are held to the same rule because a reader cannot tell from the
form of an item whether the item is still true. The cost is that a reader who wants the past has to
ask git or the system that holds the live copy of the data, which the tree alone does not show. The
same distinction between a gauge and a log holds for runtime state
([should/state-gauge-vs-event-log](#1396fcd5-fec0-4bb5-997d-fde4d43d10ae)). What the text of a
policy may say is decided by
[must/a-policy-states-only-what-is-true-whenever-it-is-read](#7b2af2be-05d4-47fa-8c20-ba48537e4106).
The retirement stub is not an exception to the gauge rule. The stub carries no description of the
retired rule. The stub carries only the anchor of the retired rule and the references to the
successors of the retired rule.

This policy is enforced by review for prose and data in general, because a checker cannot tell a
stale item from a current one. The policy gate rejects a retirement stub whose body is the old
body or whose first line is wrong. The policy gate also rejects a surviving reference to a retired
policy. The policy gate therefore makes the instruction to remove references enforceable.
