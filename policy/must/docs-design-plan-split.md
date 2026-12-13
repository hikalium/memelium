# Keep docs split into design/ (current reality) and plan/ (future work), linked by UUID anchors {#cc26dcfb-b6ea-420c-9a37-e63f3006f4fb}

Level: MUST

This policy applies to every document that describes the system in a project's documentation tree,
and to every reference to such a document. A reference may come from another document, from a
policy, from a code comment or a string in the source, or from host configuration. The test for
whether a document is in scope is whether the document describes the system. The project says
where the documentation tree lives, and this policy names the two halves inside that tree. The
split, the classification of each document, and the linking are what this policy requires.

The documentation tree MUST be split into a design half and a plan half.
A project MAY keep records that are neither design nor plan, such as procedures and dated analyses,
in places of its own outside the two halves, and names those places in a rule of its own.

- The design half (`design/`) describes the current implementation. The design half also describes
  the concepts that do not appear directly in the code but form the fundamental direction of the
  code. Everything in the design half MUST be true of the tree as the tree is.
- The plan half (`plan/`) describes future work and work under consideration. Anything not yet
  implemented belongs in the plan half.
- A document that would mix the two halves MUST be split. The implemented part goes to the design
  half. The unimplemented remainder goes to a file of the same name in the plan half. The two files
  are cross-linked. There is no exception for a "minor" remainder. If any part is unimplemented,
  the unimplemented part MUST live in the plan half.
- When plan work lands, the description of the work MUST move into the design half, and the stale
  plan text MUST be deleted
  ([must/delete-superseded-docs](#9fe3498f-9b37-4ac0-b1f5-0498ef04d7c1)). When a design fact
  stops being true, the design fact MUST be fixed or deleted immediately under the same policy.
- A plan document, or an item inside a plan document, whose work has landed is superseded text, and
  [must/delete-superseded-docs](#9fe3498f-9b37-4ac0-b1f5-0498ef04d7c1) requires the deletion of
  that text.
- The writer who places a document MUST verify the classification against the code, and the
  reviewer MUST verify the classification again. Headers drift, so a classification MUST NOT be
  assumed from headers.

The design half records state and the plan half records actions.

- The design half states what the system is now, as a present-tense description without a
  timeline. Change history, progress logs, narratives of when something was implemented, and the
  course of trial and error MUST NOT be written in the design half. Examples of such text are
  "implemented (date)", "after going through X" and "replaces the old X". Git alone holds the
  record of change. The background of a design decision MUST mention a past event only as a fact
  distilled from the event that stays true afterwards. What a measurement implies is such a fact;
  the measured values, their dates and their conditions are recorded in the dated analysis records
  and referenced by UUID. A chronicle of the process MUST NOT be written, because a chronicle
  lowers readability.
- The plan half states what to do next, as work items with completion conditions. The description
  of the current state MUST be kept to the minimum needed to define the action. The current state
  itself MUST be referenced by a link to the design half. A plan item that has landed MUST be
  deleted ([must/delete-superseded-docs](#9fe3498f-9b37-4ac0-b1f5-0498ef04d7c1)), and the design
  half MUST be updated to the current state.
- In the design half and in the plan half alike, outdated information MUST be deleted so that only
  current information remains. The same principle is stated in
  [must/delete-superseded-docs](#9fe3498f-9b37-4ac0-b1f5-0498ef04d7c1).

Documents are cross-linked by UUID anchors, not by paths.

- Every document MUST include a stable UUID anchor at the end of its H1 heading in the format
  `# <title> {#<uuid>}`, with a single space before the `{`. Generate this UUID once as a random
  UUID (for example with `uuidgen`) and never reuse it across documents. Always use this exact UUID
  in any reference to the document. Both the anchor and all of its references MUST be written in
  lowercase hex; because fragment IDs are matched literally, uppercase hex will fail to resolve.
- A reference MUST use the readable form `[<path of the document>](#<uuid>)` in prose. The link
  text is the path of the document, so a reference to a document at `design/auth.md` is written as
  `[design/auth.md](#<uuid of that document>)`. A reference MUST use the path-free form
  `NAME (uuid:<uuid>)` inside code comments and strings, where NAME is what a reader searches for.
  NAME is the path of the document, or the identifier of the policy when the target is a policy.
  A reference to a policy uses the same two forms, with the policy identifier `<level>/<slug>` in
  place of the path of the document.
- When referencing a specific section, an anchor MUST be added at the end of that section's
  heading line, and the link MUST point directly to it. The link text MUST include both the
  document path and section name in the format
  `[<path of the document> <name of the section>](#<uuid of the section>)`. Section anchors follow
  the same format as document anchors, using their own unique UUID:
  `## <name of the section> {#<uuid>}`. Section anchors MUST be added on demand only when a
  cross-reference exists, and MUST NOT be added speculatively. For targets that are not headings
  (such as a table row or list item), the link MUST use the document-level anchor while naming the
  section in the link text.
- One limitation is known and accepted. UUID-only fragment links do not click-resolve across files
  in standard renderers. The UUIDs are stable ids that grep can find. The command `grep -r <uuid>`
  finds the definition and every reference, and the ids survive file moves. Surviving file moves is
  the point.

This policy exists because a flat documentation directory mixes shipped reality with stale plans,
and path-based links break on every move. The split and the UUID anchors make "what is true now"
and "what is intended" mechanically checkable, and make references stable.

This policy is enforced by a documentation gate and by review. The gate validates the linking
conventions. The conventions the gate checks are that anchors are defined and unique, that anchors
and references are in lowercase hex, that every reference resolves, that no path link points into
the documentation tree, and that no nested-link artifacts exist. The gate runs ahead of every
deploy, and a violation fails the deploy. The gate also reports the documents the gate could not
read and fails on a non-zero count, because a verdict of zero violations only covers what was
actually opened
([should/check-the-channel-before-claiming-absence](#5b45b185-fcc4-4f98-8af3-7a844c696187)). No
check can tell whether a piece of text is true of the tree, so deciding which half a document
belongs in stays with review.
