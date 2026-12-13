# Text a program emits at run time is written in English, in ASCII {#9b8d9c9b-b173-4ac1-b81b-4ec78e94679b}

Level: SHOULD

This policy applies to the wording a program puts in front of a reader while the program runs,
when that reader is a terminal, a log or a model. That covers what a command, a script or a
service writes to standard output, to standard error or to a log, an error message that reaches
one of those, a response body that a program or an agent reads, and the prompts, tool
descriptions and tool results the program renders for a model. The test is that the text is the
program's own wording and that the text is read at run time rather than in the source. Four
kinds of text are outside this policy. The first is text the program only passes through, such
as a file name, the contents of a file, a stored document or a model's answer. The second is text
that stands in for another party's words, such as a benchmark's simulated request or a phrase a
person is expected to say. The third is a page a browser shows to a person, together with the
messages that page displays, whose language is chosen with the page. The fourth is a message
inside test code, which is read by whoever changes the tested code, with the test's source open.
The files all of these are written in are held by
[should/checked-in-text-stays-in-a-ruled-character-set](#25d130be-f5d9-47aa-a4f4-34ada9956889),
which admits Japanese. How a prompt is worded beyond its characters and its language is held by
[should/no-all-caps-emphasis-in-prompts](#807ea0c4-62f9-44f7-8e06-63a0579b0268).

The program's own wording SHOULD be English, written in printable ASCII with line feed and tab.
Text passed through is shown as it is, and a message that shows such text carries it in a
placeholder rather than in the literal. A deviation, such as a program whose job is to judge text
in another language naming words of that language, or a model prompt kept in another language
because translating it would change what is measured, is noted with its reason in a comment
beside the text or in the list of exemptions the source scan reads.

This policy exists because every reader of run-time text handles English in ASCII the same way.
An agent reads a command's output as a tool observation, so the output becomes part of a model's
prompt, and a prompt reads best as the plain English the model was trained on. A person reads
the same output in a terminal or in a log and searches it with grep, where an English word is
typed without an input method. The tools around the program, such as the compiler, git and the
service manager, already write English, so one language keeps a log readable as a whole. The
cost is that run-time text is in a different language from the Japanese prose of the documents
and comments, so a message first thought of in Japanese is translated when it is written into
the program.

This policy is enforced by review and by a source scan in the full test suite. The scan fails on
a string literal in non-test code that carries a character outside the set above, unless the
line carries the exemption comment or the file is on the scan's list of exemptions with a reason.
A message whose non-ASCII part arrives through a placeholder passes the scan, and whether that
part is really passed-through text is left to review. Rendering tests hold the rendered prompts
to ASCII, and a green scan does not prove the rendered text any more than a green rendering test
proves the sources.
