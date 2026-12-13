# Consult the authoritative specification before implementing from memory {#54763784-8cec-401c-a9ce-bf8f07c46f99}

Level: SHOULD
Scope: anyone -- an agent or an operator -- implementing or debugging behavior governed by a formal
specification or a versioned external system (HTTP, URI, JSON, WebSocket, a library API, a kernel
interface, ...).

When behavior is defined by an authority -- a standard, an RFC, the documentation of the exact
version in use -- consult the authoritative text before implementing or theorizing from memory,
and prefer its wording over recollection when they disagree. A recollection of a spec is a
hypothesis, not a source. Cite the section (e.g. "RFC 9112 Section 2.1") in a comment where the code
embodies a spec requirement.

Rationale: a measured incident -- an HTTP server emitting bare-\n header separators without
Content-Length (invalid per RFC 9112; browsers render nothing) -- was written from memory while
the exact rule was one lookup away. Companion to
[should/diagnose-by-isolation](#a7a2e027-0116-4944-868f-8894958ee7d8) (diagnose by isolation) and
the [must/consult-policy-before-acting](#590ee0aa-a47b-4e99-96cc-acb187343617) lookup pattern.
Enforcement: convention. An agent reaches the text through whatever read-only reference corpus the
project supplies it -- search, then read the exact section; an operator reads the version-matched
upstream documentation directly.
