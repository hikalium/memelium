# A field is resolved by one rule -- a path field names a real file {#7fe51f6c-b979-45b3-af36-30731899172e}

Level: SHOULD
Scope: every field one component declares and another component fills -- tool arguments,
configuration keys, request and protocol fields. It governs what a value in the field may mean,
beside [must/parse-only-the-format-you-asked-for](#4d6f3916-ec4c-45fa-95f1-44d1329d75f5), which
governs how a parser reads a format, and
[must/no-opaque-jargon-churn](#58b167c4-cbee-4150-83f8-5854349385ff), which keeps one meaning per
word: this is the same discipline applied to a declared field.

A field SHOULD carry one kind of value, resolved by one rule that a reader applies without
knowing any special case. For a field that takes a filesystem path, that rule is the filesystem:
the field admits paths the filesystem resolves under the field's root, and no reserved name,
magic value, or alias that is spelled like a path but resolved by a different mechanism. When a
special entity has to be reachable through such a field, put the entity into the space the field
already reads -- make it a real file (a bind, a link, a file written where the name says), so
that every consumer of that space -- each file tool, the shell, an external command -- resolves
the same name by the same rule, and none of them has to know the entity is special.

The test for a legitimate union. A field may admit values of more than one kind only when the
kinds are told apart structurally -- by a separate field, or by a syntax no value of the other
kind can spell (a scheme prefix, say) -- and the union is declared where the field is declared.
Ask of every legal value of the ordinary kind: could the field read it as the special kind? If
yes -- a reserved bare name is also a legal relative path -- the union fails the test. The
conventions an external command defines for its own arguments (`-` for stdin) are that command's
contract, honoured when calling it and not imported into fields this system declares.

The shape of the failure: a file tool's path argument reserves a name for a notes file that lives
outside the working directory, and every tool compares the argument against that name ahead of
path resolution. The name is not a file where it claims to be, so a listing has to synthesize a
directory entry no directory read produces; the shell sees the name only if something binds the
real file into its view, so a tool can write what the shell cannot; and every further consumer of
the path space has to either learn the special case or silently disagree with the tools that know
it. The form this clause asks for is one filesystem-side resolution -- a read-only bind mount, a
link -- that every consumer follows, and no per-tool name check.

Filed as should/ rather than must/ because a tree may carry a standing instance of a reserved name
while it is being retired; that instance, and the half of it not yet resolved on the filesystem,
is the recorded deviation, kept by the project's own rule.

Rationale. A reserved name in a path field gives one string two referents, and which referent a
consumer sees depends on which consumer it is. Everything downstream of the field then splits:
each tool carries its own copy of the branch where one resolution should exist
([should/one-implementation-per-judgement](#cd2e1de9-ffe4-4915-8106-f274647c3b59)), and the agent --
who debugs with the shell as well as with the tools -- observes files that are not there and writes
that do not land, which reads as harness misbehaviour it cannot diagnose
([should/suspect-the-prompt-before-the-model](#7cd67eb9-4848-43d5-ad81-60d74988f133) sends the blame
to the harness, and here the harness earns it). Resolving the name on the filesystem instead makes
the special entity a property of the space itself, so every present and future consumer agrees by
construction -- the move
[should/cross-task-separation-by-construction](#c0de451c-51ae-4f0c-99a4-410850b60c90) makes for
cross-task separation, applied to what a name denotes.

Enforcement: convention; review of any change that compares a path-taking field against a name
constant before ordinary resolution runs. Where a project carries a standing instance, its own
rule names the call sites and the construction they are asked to reach.
