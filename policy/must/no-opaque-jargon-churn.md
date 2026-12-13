# Name the concrete behavior -- no jargon the reader must decode {#58b167c4-cbee-4150-83f8-5854349385ff}

Level: MUST

This policy applies to every document the repository tracks. The documents are prose, comments, and
the identifiers and module names in the source. This policy also applies to commit messages, to
operator interactions, and to prompts that direct subagents. Two kinds of text are exempt. The
first kind is the counter-examples this policy itself quotes. The second kind is a dated analysis
record, which keeps the wording of the day the record was written. This policy covers how clear a
word is and also how a name is chosen.
This policy is a companion to
[must/no-unexplained-abbreviations](#f27ddaf1-4502-4025-840d-8fcc2e49da5f), which governs shortened
words inside identifiers.

Text MUST say what actually happens, in plain and concrete words. A word the reader has to decode
MUST NOT be used when the behavior can be named directly. Jargon, in-house shorthand and metaphors
are words the reader has to decode.

The test to run before using a term is whether a reader who knows the trade but does not know how
this system is built would understand the term. The line runs between the two kinds of knowledge:
standard terminology of the trade passes the test, and terminology internal to this system does
not.

- If such a reader would not understand the term, the concrete behavior MUST be described instead.
- A precise standard term of the trade used in its exact technical sense, for example "thrashing",
  is acceptable.
- A vague catch-all term MUST NOT be used.

For example, "churn" MUST NOT be written. The concrete behavior is named instead. The names of the
concrete behavior are the following.

- "busy, but making no progress"
- "repeated failed re-binding"
- "thrashing", when that standard term is exactly what is meant

A standard term such as "thrashing" stays usable in both places: as a precise technical word in its
exact sense, and as one of the concrete names that replace a vague catch-all such as "churn". What
decides the case is whether the term is exactly what the writer means.

The name of an action MUST start with a verb in the imperative form, especially when the name is
the name of a tool. The verb states what the action does. A noun in the position of the name names
the result rather than the action, and leaves the reader to guess the verb. For example, a tool
that removes emphasis markers is `fix-emphasis`, not `emphasis-fixer`.

The project keeps a mechanism that makes this control of words effective by machine. The mechanism
holds one record of which word is registered as the name of which object of the system and of
which words are retired, and it runs a check that reads that record. Which tool holds the record,
in what form, and how the check runs are the project's choice; this policy requires only that the
mechanism exists and that the record is one. The project's enforcement table names the tool in the
entry for this policy. The record MUST be consulted before choosing a name and before proposing a
new term. A registration or a retirement MUST be recorded in that one record and nowhere else. A
design document may define an object under a word before anyone registers the word. For that
reason, the check a writer runs before naming an object (the rules below) includes a grep of the
documentation tree, not only a look at the record.

Objects of the system are named under the following rules. Registered names coexist with ordinary
language, as the paragraph after the rules says.

- When a word is registered for an object, that word MUST be used for that object, and another
  name MUST NOT be invented for that object.
- Before naming an object of the system, the writer MUST check the record of words. The writer
  MUST then grep the policy corpus and the documentation tree for a definition of an object under
  the word the writer wants. A definition says which object of the system the word names, and a
  mention only uses the word in passing. If an object already carries the word, the word MUST be
  used only for that object, and the writer MUST choose for the new object a word that no object
  carries. A registered word MUST NOT be used as the name of a second, distinct object.
- A term invented to direct a subagent will appear in the output of that subagent. The term MUST
  be chosen as carefully as anything written directly.

Registering an ordinary word for an object does not ban the everyday meaning of that word in prose.
When writing ordinary prose, a common word MUST NOT be avoided because the project registered the
word, and an unnatural substitute MUST NOT be coined to steer around the registration. For example,
if a project registers "step" as the name of one model call, ordinary text still says "the steps of
a procedure". Ordinary text does not coin "the stages of a procedure" to keep clear of the
registered name. The substitute is exactly the jargon this policy forbids.

A borrowed word is a word taken from somewhere else and carried into this system. The word may
come from another system, from an earlier version of this code, or from a trade that this system
is not in. A borrowed word MUST be retired completely, rather than assigned to individual objects,
when the word is redundant or ambiguous inside this system. The word is redundant or ambiguous
when one of the following two conditions holds.

- Every object the word points to already has a registered name in the project, so the borrowed
  word is a redundant alias.
- The word spans several distinct objects of the system, and each of the objects already has a
  registered name of its own.

In each of the two cases, keeping the borrowed word records nothing new and only hides which object
is meant. A retired word MUST be retired in every language the tree writes, down to identifiers and
module names. A compound word or identifier that contains a retired word MUST be an established
word in its own right and MUST NOT reintroduce the ambiguity of the retired word.

This policy exists because a word the reader must decode slows reading and hides meaning, and
because a word borrowed from elsewhere in the tree passes a first reading while pointing at the
wrong object. A vague catch-all such as "churn" disguises whether an agent is thrashing, repeating
failed attempts, or idle, and forces the reader to guess the actual behavior. Ordinary words carry
two or more meanings across design documents and source code. For that reason the test asks which
object a word is registered for, not whether the spelling occurs. Coining an artificial substitute
to steer around a registered word creates the very jargon this policy forbids. Naming actions with
verbs makes a tool or an operation state what the tool or the operation does, rather than only the
result the tool or the operation leaves behind.

This policy is enforced by review and by the machine check the project names in its enforcement
table. The check reads the record of words and fails when an entry is malformed, so the record
stays readable by everyone who has to consult it, and it fails a tracked text that uses a retired
word wherever the tool can tell a use from a mention. What the check cannot tell is settled by
review. Review judges whether a compound that contains a retired word is an established word in its
own right. Reviewers verify that action names and tool names start with a verb, that ordinary words
are not avoided through unnatural substitutes, and that a description or a diagnosis names concrete
behavior. The same duty runs through
[should/suspect-the-prompt-before-the-model](#7cd67eb9-4848-43d5-ad81-60d74988f133), which asks a
diagnosis to start from what the agent was actually told rather than from a word about the model.
