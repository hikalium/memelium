# Large foreign-language strings live in their own file, included at compile time {#847b99e6-d6ea-448e-800d-d912271f7440}

Level: SHOULD
Scope: all code in this system -- agent deliverables and harness code alike. `include_str!` is
std, so this costs no dependency ([should/rust-first](#c24cf7c5-7971-4c38-af6e-050de0f676ba)).

A large string in another language (HTML, CSS, JS, SQL, a template, test fixture data) does not
belong inline in a Rust source file. Put it in its own file next to the source, named for what it
is (`page.html`, `style.css`), and bind it with a compile-time include:

    pub const PAGE: &str = include_str!("page.html");

"Large" means roughly: more than ~20 lines, or anything that makes the containing `.rs` file harder
to read or edit than the asset itself. When in doubt, externalize.

Rationale -- every clause is a failure measured on a deliverable that carried its page inline:

1. Editability. An asset in its own file is edited in its own language: line-based SEARCH/REPLACE
   works on `page.html` directly, with no raw-string delimiters, no escaping, and no risk that a
   Rust-side edit cuts an HTML tag in half (a committed `/canvas>` fragment came from exactly that).
2. Size. A multi-kilobyte inline string blows the containing file past tool and context windows
   (the inline page kept the whole `.rs` out of the focus window, and the loop stayed frozen until
   the asset was split out), while the code around it is a handful of lines.
3. Tooling. `cargo fmt`/`clippy` neither format nor lint the embedded language, but they do trip
   over the container file's size and string syntax; a separate file keeps each tool on its own
   territory.
4. Correctness. `include_str!` binds at compile time: no runtime I/O, no path handling, the binary
   stays self-contained, and a missing asset is a compile error, not a 404.

Enforcement: the deliverable gate's sweep moves oversized inline strings into assets as part of
its source cleanup. New code should follow the rule from the start rather than relying on that
repair. First-party Rust is covered by review.
