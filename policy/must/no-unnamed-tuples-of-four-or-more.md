# Unnamed tuples stop at three elements -- name the members beyond that {#3ea71b90-a6b8-4776-b5c1-c8329c4c6078}

Level: MUST

This policy applies to all Rust source in the repository. A tuple construct is a tuple type, a
tuple expression, a tuple-struct declaration, or an enum tuple variant. A case is in scope when a
tuple construct has four or more elements and none of the elements has a name. This policy is a
companion to [must/no-unexplained-abbreviations](#f27ddaf1-4502-4025-840d-8fcc2e49da5f). The
companion policy governs the words in a name. This policy governs values that have no name at all.

A tuple construct with four or more unnamed elements MUST NOT be used. The code MUST use a struct,
or an enum variant with named fields, instead, so that every member's meaning is explicit in the
source. Three or fewer positional elements remain allowed. Pairs and triples are readable. Beyond
three, a reader has to work out what each position means. The field access `e.4` says only that
the fifth member is wanted, and the pattern `|(_, _, x, _, y)|` says only where the two wanted
members sit. Every insertion then silently renumbers the members.

- This policy applies to type positions (`Vec<(A, B, C, D)>`), expressions (`(a, b, c, d)`),
  destructuring patterns, `struct Name(A, B, C, D);`, and `enum E { V(A, B, C, D) }`.
- The fix MUST be a named type next to the code. A comment explaining what each position means is
  not the fix.
- Where a library outside the repository returns or demands a tuple of four or more elements, the
  code MUST convert the tuple into a named type at that boundary. The unnamed tuple MUST NOT be
  carried further into the repository's own code.
- There is no exemption for existing code. An existing violation is converted, not exempted.

The two shapes below show the rule.

```rust
// not allowed
struct Task(DateTime, String, Kind, bool);
let rows: Vec<(DateTime, String, Kind, bool)>;

// allowed
struct Task {
    started_at: DateTime,
    identifier: String,
    kind: Kind,
    failed: bool,
}
let rows: Vec<Task>;
```

This policy exists because positional meaning is jargon at the value level. A rework that grows an
anonymous tuple of five elements into one of six forces every call site and every test to be
re-read, so that the reader can learn which string is which. The tax is the same tax that
[must/no-unexplained-abbreviations](#f27ddaf1-4502-4025-840d-8fcc2e49da5f) bans for identifiers.

This policy is enforced by a source test and by review. The source test scans the Rust sources the
project's enforcement table names, with comments and string literals stripped, and fails the test
suite on wide unnamed tuple constructs. Rust sources outside the named set are review territory. The
source test reads existing code as readily as new code. Review covers the positions the scan cannot
read.
