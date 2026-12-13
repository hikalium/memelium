# Plain human prose in agent-facing prompts (no all-caps) {#807ea0c4-62f9-44f7-8e06-63a0579b0268}

Level: SHOULD
Scope: every string the harness renders into an agent's prompt or tool observation (system
prompts, protocol blocks, pins, interrupts, nudges, rejections, gauges, digests). It is about
the string as rendered, not about the file the string is written in; the file is held by
[should/checked-in-text-stays-in-a-ruled-character-set](#25d130be-f5d9-47aa-a4f4-34ada9956889).
Which characters and which language the rendered string uses is held by
[should/text-a-program-emits-is-english-ascii](#9b8d9c9b-b173-4ac1-b81b-4ec78e94679b), and this
policy holds the rest of its wording.

Prompt text SHOULD use plain sentence case for emphasis. All-caps words (`NEVER`, `ONLY`, `DO NOT`,
`VERBATIM`, ...) act like CSS `!important`: each one over-biases the model toward that clause,
and as they accumulate they compete with each other until none of them means anything -- a
stopgap that becomes a permanent distortion. State the rule plainly; if a clause needs more
weight, give it a better position (closer to the decision point -- the SIGNAL intensity model)
rather than louder typography.

Exceptions: technical tokens and acronyms (JSON, HTML, CSS, URL, QA, ID, LLM, ...) and
machine-parsed protocol markers (`<<<<<<< SEARCH` / `>>>>>>> REPLACE` fence tokens,
`UITEST-*` stdout markers) are not emphasis and stay as they are.

Beyond capitalization, the prose itself SHOULD read like the plain human writing the model was
trained on:

- Write complete sentences, one instruction per sentence. Explain with "because", not with
  nested dash-asides or semicolon-chained fragments.
- Write a relationship out in words rather than in notation. ASCII arrows (`->` chains) are
  ASCII and still out-of-distribution typography for a prompt; the characters outside ASCII
  (box-drawing, warning signs, check marks, em-dashes, math symbols) are already excluded by
  [should/text-a-program-emits-is-english-ascii](#9b8d9c9b-b173-4ac1-b81b-4ec78e94679b).
- No terse abbreviations ("esp.", "approx."); write the word.
- JSON examples, commands, and markers go on their own line, introduced by a sentence such as
  "You can run the tests again with the command below." Never embed JSON mid-sentence.

Document-level layout: structure is carried by line breaks, not by punctuation inside a
paragraph.

- The first line of a tool observation states the outcome in one sentence ("The todo was not
  added."). Details, required actions, reference material, and status notes follow, ordered by
  importance (the order may flex when importance demands it).
- A blank line separates logical blocks; one topic per block.
- Lists are vertical, one item per line, prefixed with "- "; never semicolon-joined inline.
- Reference material is a labeled menu ("Tips: available todo actions (one per line):") of
  copy-ready lines, not narrative prose.
- State each fact once, in the one place it fits best, and do not pad with extra information;
  error-driven disclosure (the refusal that names the rule when it is hit) beats repeating
  every rule everywhere.

Rationale: the prompt corpus had accumulated shouted words on every surface, the same ones
repeated from surface to surface (`ONE`, `NEVER`, `MUST`, `DIFFERENT`, ...) -- once every clause
shouts, the emphasis carries no signal, only bias.

Enforcement: rendering tests cover the system prompt, protocol blocks, pin, repair block, nudges
and reset notices. They reject non-allowlisted all-caps words and the abbreviated qualifier
forbidden by this rule, and they reject non-ASCII text for
[should/text-a-program-emits-is-english-ascii](#9b8d9c9b-b173-4ac1-b81b-4ec78e94679b). New
prompt surfaces join that artifact list. A separate rendered dashboard test holds that page's
chrome text, feed labels and comments to ASCII as well, a choice made for that page.
Checked-in files are covered by [should/checked-in-text-stays-in-a-ruled-character-set](#25d130be-f5d9-47aa-a4f4-34ada9956889),
whose scan admits Japanese. A green file scan does not prove this rendering rule, nor do green
rendering tests prove the checked-in files.
In the documents and the source comments that the documentation gate scans, the gate reports
a closed list of ordinary English words written in capitals
([must/no-markdown-emphasis](#752aebe8-b627-4844-9788-bda56eb83f71)).
