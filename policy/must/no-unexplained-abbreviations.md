# Do not abbreviate names without a clear reason {#f27ddaf1-4502-4025-840d-8fcc2e49da5f}

Level: MUST

This policy applies to all names a reader must decode. The names are variables, functions, types,
modules, file names, command-line subcommands and configuration keys, in code, in documents and in
tooling. The test for whether a name is in scope is whether a reader has to decode the name to
reach the concept the name stands for. This policy is a companion to
[must/no-opaque-jargon-churn](#58b167c4-cbee-4150-83f8-5854349385ff). The companion policy governs
which word is chosen, in prose and in names alike. This policy governs only whether a chosen name
is abbreviated.

A name MUST use the full word. An abbreviation MUST NOT be coined unless there is a clear, stated
reason. Truncations, vowel-dropping and in-house initialisms are abbreviations. An abbreviation
makes the reader decode the name back into the concept. The decoding lowers readability for every
future read, to save the writer a few keystrokes once.

- An abbreviation that is itself the standard term a reader already knows is allowed without
  justification. Examples are `id`, `max`, `min`, `len`, `URL`, `HTTP`, `LLM` and `TOML`. The test
  for a standard term is whether a reader who has never seen this codebase reads the term without
  expanding the term. A shortened form that only a reader of this codebase would expand, such as
  `cfg`, `ctx`, `env` or `repo`, is not a standard term. Where two readers disagree about a term,
  the decision MUST be recorded in the project's registry of words
  ([must/no-opaque-jargon-churn](#58b167c4-cbee-4150-83f8-5854349385ff)), so the same argument is
  not had twice. An idiomatic local name with a tight scope, such as a loop index `i` or a short
  closure parameter, is also allowed without justification.
- Everything else MUST be written out. The name is `supervisor`, not `sup`. The name is `request`,
  not `req`. The full word `configuration` is preferred, the standard `config` is acceptable, and
  `cfg` is not.
- A clear reason, such as a hard length limit imposed from outside, MUST be recorded beside the
  name, at the place in the code or the document where the name is introduced. Where the place the
  name lives carries no comment, such as a configuration key or a subcommand, the reason MUST be
  recorded in the schema, in the help text, or in the document that defines the name.
- There is no exemption for existing code. An existing violation is converted, not exempted.

This policy exists because a name is read far more often than the name is written. An unexplained
abbreviation is jargon at the identifier level and costs every reader time. The writer saves
keystrokes once, and every later reader pays the decoding. The cost lands on the people who did not
choose the name.

This policy is enforced by review. A tool can flag a word the tool does not know, and a tool cannot
judge whether an abbreviation has a clear reason recorded beside the abbreviation. Review is
therefore where the case is settled. The reviewer reads every new or renamed identifier for a
shortened word. Where an abbreviation stays, the reviewer looks for the recorded reason.
