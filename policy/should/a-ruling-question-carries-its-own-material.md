# A question that asks for a ruling carries the material the ruling needs {#62e817a8-8db9-43ca-99ad-6b81b1f55bd0}

Level: SHOULD

This policy applies to every question put to the operator that asks for a decision, such as a
ruling, an approval or a choice between options. It is a companion to
[must/ask-for-a-ruling-with-the-question-tool](#33f9b9d0-fe2d-4199-a8b8-e3a90c3e67e7). That policy
governs the channel, which is the question tool and never prose. This policy governs what the
question contains, and which choices are settled by measurement instead of being asked. A short
follow-up inside an exchange the operator is already holding in view is outside this policy.

A question asking for a decision SHOULD be answerable from the question alone. It carries the
following material in the question itself and not by reference.

- What is being attempted, and why the decision is needed now.
- What is wrong. This is the problem the decision answers, said as what fails or what is missing
  and whom or what that affects.
- How things stand today, measured rather than characterized.
- For each option, what the option changes. The question names each file, function, process,
  setting or service that the option changes. For each one it says what it does now and what it
  will do after the change. An option that changes nothing says so.
- For each option, what changes for the operator. This is what the operator will see, use or have
  to do differently once the option is carried out. An option that changes nothing for the
  operator says so.
- For each option, what it costs. The cost covers the implementation work, what the option
  forecloses and what stays broken.
- What stops until the answer arrives.

A request for permission to make a change, such as a fix, is a decision of this kind. The change is
one of the options, and the question describes it by the material above. A question that says only
that a fix needs a program change gives the operator nothing to judge the fix by.

A name is not an explanation. Each name of a file, function, setting or other internal thing that
the question gives comes with what that thing does, in plain words that a reader who has not
opened the code can follow. The name may follow the explanation in parentheses. The question uses
the vocabulary the repository already uses, and it names a part of a program by what the part does
and not by an everyday metaphor chosen to sound simple
([must/no-opaque-jargon-churn](#58b167c4-cbee-4150-83f8-5854349385ff)). A section number, a document
anchor, or 「上の説明参照」 is not material. The reader of the question card has not opened the
document, and a pointer asks the reader to go find what the question should have carried.

A pointer is not material, but the source of a premise is evidence. When the question turns on what
a document or code says, it SHOULD also link the exact lines it rests on, pinned to a commit, beside
the material it carries. A mismatch between a design document and its implementation is one such
question, and a rule whose wording is in doubt is another. A line range pinned to a commit is a
frozen position in the sense of
[should/reference-by-stable-identifier](#594cda8b-b440-4ddf-9dbc-92e58b1fa32d). No later edit moves
the lines that commit holds. The operator who needs the source text to judge, and not only its
summary, can then read it in one step instead of searching the repository for the section the
question names.

Each option settles the matter. Choosing one SHOULD NOT leave a further decision to make. An option
that reads "adopt it, and then decide where it lands" is two questions wearing one label, and the
operator cannot pick it without committing to something unstated. The writer of the question splits
the decisions and asks them in order, or folds the second one into the option text so that picking
it fixes both. Knowing which option one wants is not enough to answer a question of that shape.

Before the question is sent, a reader who did not write it SHOULD read the question alone, with
nothing else beside it. The reader says whether the problem, what each option changes and what each
option changes for the operator can be told from the question, and whether the wording is plain
and natural in the operator's language. The reader also says whether any option changes something
for the operator at all; a question where none does is not sent (see the choice that changes
nothing for the operator, below). The reader proposes a rewrite for each phrase that is not plain,
and the writer checks the rewrite before taking it. When the question already goes through a
review, this reading is part of that review and not a step of its own. When the reading finds a
gap, the writer fills it and has the same reader read the filled question once more.

When a question comes back unanswered or sent back, the repair is not to rephrase it. The writer
finds the premise that was missing, puts that in, and then asks again. When the missing premise is
of a kind that the list of material above does not name, the writer also adds that kind to the list
and has that change reviewed before asking again, so that the next question carries it from the
start. Asking again does not wait for the change to the list to land.

Any fact that can be established without the operator is established before the question is asked,
and the question presents the result. Such facts include a rate, a distribution, the cost of each
option, and whether an existing policy already covers the case. This is not merely courtesy toward
the reader. A ruling given on unmeasured grounds becomes a fact that nobody can reproduce later.

A choice that an experiment can settle SHOULD NOT be put to the operator at all. An experiment can
settle a choice when a reproducible measurement ranks the options by a criterion the work already
has, such as how often a task succeeds, how long a run takes, or how much of the input fits a
budget. The assistant designs that measurement, runs it, records the setup and the results where the
project keeps measurements, takes the option the results favour, and reports what was measured and
what was taken. This rule then decides the case, so the case is not one that
[must/ask-for-a-ruling-with-the-question-tool](#33f9b9d0-fe2d-4199-a8b8-e3a90c3e67e7) sends to the
operator. Only the part that no measurement can settle is asked, with the measurements already
taken as its material. That part is which criterion counts, which loss is acceptable, or whether an
action that a policy reserves for the operator may happen at all. When such an action can take
several forms, such as a limit or an order in which items are dropped, the question asks whether
the action may happen and says that the form will be settled by measurement.

A choice that changes nothing for the operator SHOULD NOT be put to the operator either, unless a
policy reserves the operation for the operator's ruling. A choice changes nothing for the operator
when no option changes what the operator sees, uses or has to do. The assistant's own way of
working is the usual case. Examples are the name of a branch, whether a proposal goes up on a new
branch or by a force push to its own proposal branch
([must/never-rewrite-history-others-hold](#d981fa8a-3276-47f2-a184-f805af354bee) allows both), and
the order of commits. The assistant takes the option the policies favour and reports what it took.
When the environment refuses one such way, the assistant takes another way the policies allow,
without asking leave for the refused one, and reports the refusal with its text.

This policy exists because a question sent without its material cannot be understood, and a
question that cannot be understood comes back instead of being answered. A survey of the ruling
questions in the sessions that raised any found the following. The returns asked for an
explanation, rejected the premise outright, or went unanswered, and they were spread
across those sessions rather than confined to one. Length was not the variable. The questions that
were sent back and the ones answered first time averaged the same length. The variable was where
the material sat. Every question that carried its background inside the card was answered in one
pass, and each returned question quoted there was a single line that pointed elsewhere, such as
「(上の説明参照)」. A question can also carry its background and still come back. One question
named the code at fault in internal names and was sent back as hard to follow. Its rewrite was
plain but did not say what the fix would change, and it was sent back again.
A writer who avoids internal names tends to reach for everyday metaphors, and a metaphor leaves the
reader to guess which part of the program is meant.
The writer of a question already knows what the question leaves out, so the writer cannot see the
gap, and a reader who did not write it can. A ruling given on the evidence a question stated can be
wrong when that evidence was not measured. A display limit was once fixed that way, and a later
sweep of the whole log found no count matching it. The operator is not an oracle for a choice that
a measurement can make. A judgment given without a measurement cannot be checked or repeated, while
a measurement can be run again when the work changes, and the work does not stall while the answer
is awaited. A question none of whose options changes anything for the operator is one the assistant
can settle itself, and the operator sends such a question back unanswered. The reading before
sending therefore asks whether any option changes something for the operator.

This policy is filed as should/ rather than must/ because whether a question carries enough
material is a judgment that no check can make, and a miss shows at once when the operator sends the
question back.

This policy is enforced by convention, at the moment the question is written, and by the reading
before it is sent. The signal that it was skipped is a question that comes back asking for the
situation or for what a change will do. That return is the rule firing, not the operator being
difficult.
