# Reference items by stable identifier, never by position or by an unresolvable description {#594cda8b-b440-4ddf-9dbc-92e58b1fa32d}

Level: SHOULD

This policy applies to every reference from one artifact or message to another. That covers
cross-references in documents, comments and data, and the references a reply, report or request
makes to another thread, issue, pull request, document or command when it is sent to the operator
or to another session.

Refer to items by stable identifiers, such as names, titles and dedicated IDs, never by position
(item numbers, section numbers, line numbers). Positions silently change when content is edited,
and every positional reference elsewhere rots. When ordering itself encodes meaning, such as
priority, do not add index numbers on top of it. Index numbers duplicate what order already
expresses and drift independently of it.

A description that only the author can resolve is a position in disguise. "The other thread",
"the item above" and "the earlier request" point at a target through where the reader is assumed
to stand, and a reader who arrives from somewhere else, or later, cannot tell which target is meant.
A message that points at another thread, issue, pull request, document or command SHOULD name the
target by its title, and SHOULD carry a link to it wherever the medium renders one (a thread link
in a project thread, a URL elsewhere). An author who does not hold the identifier yet, because the
target is still being created, obtains it before mentioning the target, and leaves the target out
of the message until then.

Position is admitted where the number at the far end is frozen, meaning issued or agreed elsewhere
and outside the reach of the author who cites it. The divisions of an external standard (an RFC, a
Unicode chapter) and a label a document assigns to a division of itself with a letter prefix
(a design document's Section A9.8) are of that kind. Nothing an editor of this tree does moves
them, so a reader following one arrives where the citation meant. A running number that the
document's own author shifts by inserting ahead of it, such as a section number in an analysis
record, an item number or a line number, is not frozen, and the rule above governs it. Give the
target an anchor of its own
([must/docs-design-plan-split](#cc26dcfb-b6ea-420c-9a37-e63f3006f4fb)) and point at that.
A pointer to something the reader sees in the same message at the same time (the command below,
in a message that carries the command) has nothing to resolve and is outside this policy. What a
question for a ruling has to carry in itself, rather than point at, is
[should/a-ruling-question-carries-its-own-material](#62e817a8-8db9-43ca-99ad-6b81b1f55bd0).

This policy exists because positional references rot and unresolvable descriptions strand the
reader. Roadmap item numbers were referenced from code and sibling documents, and every insertion
or completed-item deletion invalidated them, while order already carried the priority. A reply
that says a request is in another thread, without the thread's title or link, leaves the operator
unable to find the thread and costs a round of asking where it is. Following the policy costs the
author the time to obtain an identifier before writing. A message that names a thread not yet
opened waits until the thread exists.

This policy is enforced by the documentation gate, by a test and by review. The gate rejects
unresolved UUID anchors and path-based document links before deployment. The test rejects
review-round labels such as "review r6 N1", which name no record a reader can open, in the documents
and the source files the project lists for it. Data, prose outside those places and messages are
covered by review.
