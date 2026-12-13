# A module's dependencies name the defining module and follow the declared layers {#a15d6d7c-8a22-47f0-a840-157124790c44}

Level: SHOULD

This policy applies to the references between modules in Rust code in this repository. It covers
two questions about one reference. The first is which module path the reference reaches an item
through, and it applies to new code and to code being restructured. The second is whether the
referring module may reference the target module at all. It applies to every reference made by a
module of the base layer, where the code base declares some modules as its base layer, because a
check reads every reference of the base modules. Whether an answer is computed in more than one
place is [should/one-implementation-per-judgement](#cd2e1de9-ffe4-4915-8106-f274647c3b59)'s question.

A dependency edge between two modules SHOULD be visible and allowed. It names the module that
defines the item, and it points in a direction that the declared layering allows.

- Reference an item by its defining module's path (`use crate::defining_module::item;`). Do not
  reference it by a `crate::X` path that only resolves through another module's import list. A
  `use` declaration is itself an item, and Rust's ancestor-privacy rule makes even the private items
  of an ancestor module reachable from its child modules. A private import in the crate root
  therefore becomes a crate-wide alias, through which `crate::item` resolves without anyone
  declaring that dependency.
- When code moves between modules, a `crate::X` reference that stops compiling after an import list
  is cleaned up is this defect. Repoint it to the defining module.
- Where the code base declares a base layer, a base module SHOULD reference only other base
  modules, the standard library and external crates. The base layer holds the parts that every
  layer uses, such as reading the clock, writing a file atomically and writing a log line. A base
  module that needs a value owned by an upper module takes the value from its caller, or the item
  moves down into the base.
- The list of base modules is kept with the check that holds the rule, so that adding a module to
  the base is one reviewed change.

This policy exists because a hidden or upward edge lets a change reach modules far from it. While
a crate root was being decomposed, modules kept compiling through its leftover import lists, which
hid the true dependency edges. Deleting the unused imports from the crate root then broke sibling
modules at a distance. The split only became independent of the order of the steps after all
cross-module references were repointed to their defining modules. The upward case was measured in
the same code base. A log-writing base module wrote an agent's status file through the agent-state
module, and the agent-state module used a constant of the log module. A base module that builds
the paths of the tree read an agent's state record. The measurement found that such edges joined
most of the modules that used the base into one cycle through the upper layer. The mechanism
follows from the cycle. A change in the upper layer can reach every layer through the base, and
the base cannot be read and fixed apart from the upper layer that it reaches. The cost is a
parameter that a base module sometimes takes from a caller that already has the value, and a
module that sometimes moves down into the base before an upper module can use it.

This policy is enforced by the compiler, a hygiene check and review. The compiler resolves the
paths but does not tell an alias from a defining path, so review covers the first question. A
hygiene check reads the references of each base module and fails when one points outside the base
list.
