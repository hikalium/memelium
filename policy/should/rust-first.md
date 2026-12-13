# Prefer the standard library -- adding a dependency requires recorded justification {#c24cf7c5-7971-4c38-af6e-050de0f676ba}

Level: SHOULD
Scope: all first-party Rust code (agent runtime, supervisor, CLI, host tooling) and agent-produced
Rust deliverables.

New functionality SHOULD be built on the Rust standard library alone. Adding a crate -- or growing
the dependency tree of an existing one -- SHOULD NOT happen without a recorded justification (in
the commit message or a code comment) naming what the crate provides that std cannot reasonably
cover. std goes further than habit suggests: `std::net::TcpListener` serves HTTP,
`std::process::Command` orchestrates external tools, `include_str!` embeds assets
([should/externalize-embedded-assets](#847b99e6-d6ea-448e-800d-d912271f7440)), so a tool of this
shape is written without pulling in anything new.

Which language to use is not this policy's question -- the project's language rules decide that.
This policy governs how much you pull in once you are writing Rust.

Rationale: every dependency enlarges the audit surface and the artifact every review must cover,
and, where the project builds offline from a vendored set, that set as well. A small, boring
dependency tree is a feature.
Enforcement: review of dependency-manifest changes and the project's deliberately short
dependency list.
