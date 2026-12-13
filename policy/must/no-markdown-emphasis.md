# No markdown emphasis -- anywhere {#752aebe8-b627-4844-9788-bda56eb83f71}

Level: MUST

This policy applies to every string the project produces. The strings are agent-facing prompts and
tool observations, policy files, design and plan documents, code comments, commit messages, viewer
text, and chat replies from assistants to the operator. This policy applies in all languages. The
test for whether a marker is in scope is whether the marker decorates text for weight. Emphasis is
in scope wherever text is read, not only inside a full sentence. A table cell, the label of a list
item, a heading and a short status line are all in scope. The list below says what is not emphasis.

Markdown emphasis markers MUST NOT be used for emphasis in prose. Bold markers (`**...**` and
`__...__`) MUST NOT be used. Italic markers (`*...*` and `_..._`) MUST NOT be used. Decoration by
any other means MUST NOT be used either. Examples of such decoration are the HTML tags `<b>`,
`<strong>`, `<i>` and `<em>`, and the strikethrough markers `~~...~~`. A word MUST NOT be written
in capitals in order to shout
([should/no-all-caps-emphasis-in-prompts](#807ea0c4-62f9-44f7-8e06-63a0579b0268)). The keywords of
the policy format, such as MUST and SHOULD, are not shouting and stay. A clause that needs more
weight gets a better position, closer to the decision point, or gets a sentence of its own. A
clause that needs more weight does not get louder typography.

The following are not emphasis and stay as they are.

- Structural markdown stays. Structural markdown means headings (`#`), lists, tables, code fences
  and backticked spans. A numbered list item starts with its number and a period (`1. `). A list
  item that is not numbered MUST start with `- `. A list item MUST NOT start with `*`, because the
  scan pairs `*` markers across the lines of one block and would read two list markers as one
  emphasis span. A list item MUST NOT start with `+` either, so that every unnumbered list in the
  tree uses one marker.
- Literal asterisks and underscores with technical meaning stay. Examples are glob patterns
  (`tasks/**`, `*.sh`), code (`pub const PAGE`), regular expressions, and identifiers with
  underscores. An identifier with underscores stays as the identifier is, with or without
  backticks, because the scan pairs `_` only at a word boundary. A pattern that carries a literal
  `*` MUST be written inside backticks, because the scan pairs `*` anywhere in the block.
- A quotation of pre-existing text that itself contains emphasis stays, when the quote must match
  the original byte for byte.

This policy exists because emphasis typography is the same failure class as all-caps shouting. The
policy [should/no-all-caps-emphasis-in-prompts](#807ea0c4-62f9-44f7-8e06-63a0579b0268) records the
same mechanism for all-caps words in prompts. Each marker over-biases the clause the marker wraps,
and accumulated markers cancel each other into pure noise. The same text is also read raw far more
often than rendered. Agents receive documents as plain strings, terminals show literal asterisks,
and diffs and greps are cluttered by the markers. Convention alone drifts without a recorded rule.
Markers enter a corpus one edit at a time, each marker locally justified, and no reader of any
single edit is placed to notice that the whole has drifted. The rule applies beyond prompts to every
written surface, chat output included.

This policy is enforced by a documentation gate and by review. The gate flags prose emphasis in the
tracked documents, policy files and role text that the project's scan selects, and allows exactly
the exceptions listed above. The gate also reads the comments in tracked Rust sources, so a comment
is judged by the gate rather than by review alone. The gate runs before deployment, and a violation
stops deployment. A companion repair tool deletes only emphasis markers outside code spans, and the
tool rewrites markdown only. A comment in a Rust source is repaired by hand. The repair is
idempotent and shares the engine of the gate. Prompt artifacts are covered by the rendering checks
for [should/no-all-caps-emphasis-in-prompts](#807ea0c4-62f9-44f7-8e06-63a0579b0268). Commit
messages, tool observations, viewer text and chat replies are review territory. The reviewer looks
for paired `*` or `_` markers around prose.
