# Truncate data only by a recorded ruling, and never on the way to storage {#4418f586-cc82-4d01-9c20-cf798e83145e}

Level: MUST

This policy applies to every site that passes data to a program. A site is a place that data
passes through. The program can be a store, a log, a language model, another process, or another
agent. Examples include a log writer, a record store, a prompt builder, and a tool that returns an
observation to the model. A site is classified by the reader it is built for. A site that is built
to show content to a person, such as a web view, a terminal transcript, or an endpoint that carries
content only to a view, is governed by
[must/keep-core-content-whole-in-ui](#e302c1a4-fe31-4d35-a5f6-05b61b81fc4a) instead. Content
that fails to parse is governed by
[must/no-silent-discard-of-model-output](#1c57723a-675a-4713-bc76-959bb1e30e6b) instead.

A cut is any form that is shorter than the full data. A count, a summary, a single page, and a
short excerpt are all cuts. They are cuts even if the whole data is available in another place.

Data MUST NOT be cut on the way to storage. A stored record MUST hold the whole data it receives. A
stored cut is a deletion, and deletion is forbidden for any reason. A summary that a record keeps
next to the whole data is not a cut of that record.

A maximum size limit on an input is not a cut. An input over the limit MUST be rejected visibly,
such as by an HTTP 413 error or a named refusal. The input MUST NOT be stored as a short copy.

Data that a site passes to a language model or to another program MUST NOT be cut unless all three
conditions below are true. If the whole data does not fit and no ruling allows a cut, the site MUST
say so by a warning or a rejection. It MUST NOT quietly pass on a short version.

1. The operator has made a ruling that allows that specific cut. The ruling MUST be recorded as a
   ruling file in Lean, and a comment in the code MUST NOT mention the ruling. There is one ruling
   file for each ruling, in the place the project names for ruling files. The ruling file names each
   cut that the ruling allows, by the file and the constant that make the cut, or by the function
   that makes it when no constant does. The ruling file also gives the date, the words of the
   operator, and the dated analysis record that holds the measurements. The ruling file is the only
   link between the ruling and the cut, so no comment in the code gives the ruling, its date, or its
   measurements.
2. Where the cut happens, the receiver is told three things in the data it receives: that something
   was removed, how much was removed, and where to find the whole data.
3. The whole data is stored and available at the location given in the notice.

This policy exists because a cut removes data that a later reader needs, and a program or a model
that reads a cut cannot tell what is missing unless it is told. In the case that led to this rule, a
store kept a limited number of items. A comment said that the other items were in another view, but
that view only reached back to recent runtime logs. The old logs were deleted and the limited list
was saved as a permanent record. The dropped items were lost, but the record looked complete.
Rulings are written as ruling files so that a check can read them. A comment that restates a ruling
in words cannot be checked, and it goes stale when the ruling changes. The cost is that every cut of
the input to a model waits for a ruling from the operator.

This policy is enforced by a mechanical check and by code review. The project MUST check
mechanically that every cut a ruling file names exists in the code, and that the comment at each
such cut does not mention a ruling. Reviewers check every constant that limits a length, a line
count, or an item count in code that writes storage or builds data for a program. Reviewers check
the three conditions and check that no cut happens before storage. A cut without a ruling, or
without a notice, is removed. Reviewers do not look for a new reason to keep it.
