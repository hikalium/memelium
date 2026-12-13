# Checked-in text is written in a ruled character set {#25d130be-f5d9-47aa-a4f4-34ada9956889}

Level: SHOULD
Scope: every file this repository tracks that reads as UTF-8 text: Rust and JavaScript sources,
Markdown, TOML, HTML, unit files, fixtures, policy documents, this file. It covers the bytes in
the file, not the strings a running program builds. Companion:
[should/text-a-program-emits-is-english-ascii](#9b8d9c9b-b173-4ac1-b81b-4ec78e94679b), which holds
the other side of the same concern and is described under "Two layers" below.

A checked-in text file SHOULD contain only characters that the list of admitted characters,
described below, admits. Write English prose and identifiers in ASCII, Japanese prose in kana and
CJK ideographs, and reach for the ordinary ASCII spelling whenever a symbol is tempting: "->" for an
arrow, "<=" for an inequality, "-" or ", " for a dash, "Section 3" for a section mark, "x" for a
multiplication sign. A relationship written in words survives every terminal, every diff viewer,
every grep, and every model that reads the file later.

The list of admitted characters is the type `AdmittedCharacterCategory` in the Lean version of
this policy, which sits beside this file in `should/`. Each name in that type is one category,
given with the category's name and every code point the category admits: a range as its first and
its last code point, and a single code point with its glyph, so a reader can see what is meant and
the type checker and the scanner can verify the two agree.

The ranges in words: printable ASCII is space through tilde; the two whitespace characters are the
horizontal tab and the line feed, so a carriage return is outside the set and files are LF-only;
hiragana and katakana are their ordinary blocks; the ideographs are CJK Unified Ideographs. The
thirteen CJK punctuation marks and the four fullwidth punctuation marks are named one by one
because they sit outside those blocks and each was ruled in individually.

Everything else is outside the set, and the frequent cases are worth naming so the rule is
concrete: the em dash and en dash, the section sign, the ellipsis, curly quotes, the middle dot,
the prime, the bullet, arrows of every direction, box-drawing pieces, mathematical operators and
Greek letters, circled digits, check marks and warning signs, emoji, the fullwidth forms of ASCII
punctuation not named in the list (plus, solidus, equals, colon, semicolon), the fullwidth digits,
the zero width space, the byte order mark, and the ASCII control characters other than tab and line
feed. Four fullwidth forms stay, because Japanese prose in this repository writes them and the
ASCII spelling reads wrong between kana: the parenthesis pair, and the question mark and the
exclamation mark. The fullwidth digits stay out even so, because a
fullwidth digit and its ASCII counterpart carry the same number, and admitting both would give
the tree two spellings for one value.

Growing the set is a policy edit. A character is admitted by adding it to the list of admitted
characters in the Lean version of this policy in a reviewed commit, and by nothing else. That is
the whole approval mechanism, and it is the reason the list lives beside this policy rather than in
the checker.

Two layers. [should/text-a-program-emits-is-english-ascii](#9b8d9c9b-b173-4ac1-b81b-4ec78e94679b)
governs the wording a program renders at run time for a terminal, a log or a model, and asks it for
English in ASCII, because those readers all handle plain English the same way. This policy governs
the files checked into the repository, and admits Japanese, because the repository's prose is
written in Japanese. Neither subsumes the other: a Rust source file may hold Japanese comments and
still fail [should/text-a-program-emits-is-english-ascii](#9b8d9c9b-b173-4ac1-b81b-4ec78e94679b) if
the message it prints carries an em dash, and a printed message may be pure ASCII while the file
around it carries one.

Scanned files: what `git ls-files` reports. A file that is not tracked is not scanned, so a new
file joins the gate when it is added to the index. A tracked file whose bytes are not valid UTF-8
carries no characters to judge; it is neither passed nor failed, and the count of such files is
printed on every run so a green verdict is never read as covering them
([should/check-the-channel-before-claiming-absence](#5b45b185-fcc4-4f98-8af3-7a844c696187)).

Some path prefixes are left unscanned, and the list of them is held in the Lean version of this
policy beside the list of admitted characters. A prefix is added to it by a reviewed edit to that
list, as a character is added to the set. Two kinds of file qualify.

- A directory of text and data that others made, kept exactly as it was fetched so a citation can
  be checked against the original. Rewriting its punctuation would make it something other than
  the source it is cited as.
- A file that a code generator writes and that a check compares byte for byte with a fresh run of
  the generator. The symbols such a file carries outside the set come from the generator, so
  rewriting them would break that comparison. A file written by hand beside it stays scanned.

Verbatim quotation is written in this set as well. A commit subject, a question put to the
operator in an earlier session, a superseded revision of a document, a line of tool output: when a
tracked file quotes such text, it spells the quotation in the admitted characters, exactly as it
spells the prose around it, and the difference from the source is the typographic one this policy
causes. A quotation rewritten that way carries what identifies the original beside it -- a commit
hash, a session id with the date, a path with the revision it was read at -- so a reader can fetch
the source and compare it against the quotation: a policy that quotes a commit subject names the
hash in the same paragraph, and an analysis that quotes an earlier revision of a document names
the document and the revision.

What this keeps is one character set per file, so a grep behaves the same over quoted text and
over prose, and a quotation stays legible to every tool and every model that reads the tree. What
it gives up is grepping the quotation as though it were the original: `git log --grep` for a
subject that was typed with a section sign no longer matches the way this repository now spells
that subject, and [must/never-rewrite-history-others-hold](#d981fa8a-3276-47f2-a184-f805af354bee)
keeps the history unrewritable, so the identifier beside the quotation is the only route back to the
source. Text that has to stay byte-identical to what it quotes belongs under a path prefix in the
list of unscanned prefixes, where the gate does not read it, rather than inside a quotation in a
scanned file.

Rationale. The repository had accumulated a private typography that nobody chose: four different
dashes, three ways to write "approximately", box drawing used as section rules in Rust comments,
and six Cyrillic letters typed by accident inside Latin words (the word "byte" spelled entirely in
Cyrillic, and "corpus" carrying two Cyrillic letters) that no reviewer noticed because they render
as ordinary text. Every one of these costs something concrete. A grep for a section heading misses
it when the heading is spelled with a character the searcher cannot type. A diff of two dashes
looks like no diff. A model reading the tree spends attention on typography that carries no
meaning. And 「日本語の文字」 turned out to have no agreed definition, which is why the set is
enumerated by code point in the list of admitted characters rather than described in words.

Enforcement: a character-set scanner reads the list of admitted characters from the Lean version
of this policy and exits non-zero on a violation. It can report all findings, counts by file, code
point or directory, or inspect selected paths. A directory narrows the tracked scan without
changing a file's verdict; directly named untracked files are inspected and identified as such.
Missing paths, paths outside the repository and directories selecting no tracked files are errors
rather than empty green verdicts.

Every run separately counts judged files, invalid UTF-8 files, excluded-path files and unreadable
files, and names each skipped or unreadable file. Scanner tests cover list parsing, finding
positions, identical verdicts across path selections, empty selections and separate scope counts.

The repository test suite and the pre-deployment character check both run the tracked-tree scan.
The latter precedes compilation and installation, stops on a violation and distinguishes a failed
scan from findings. A wiring test checks that ordering and both failure classes.

Neither gate judges untracked files until they join the index. Invalid UTF-8 has no decoded
characters to judge; excluded reference material keeps its original typography. Scope counts
show these limits. A task's own full gate runs in a different repository and does not perform
this repository's character scan.
