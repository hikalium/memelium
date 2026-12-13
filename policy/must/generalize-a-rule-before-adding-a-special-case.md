# Generalize a rule before adding a special case to it {#cd3cc696-6132-4197-a2e5-ee55ea79b3b9}

Level: MUST

This policy applies to every change that adds a case to a rule. A rule here is a policy, a writing
rule, a checker rule, a review viewpoint, a procedure step, or a branch in code that decides how a
class of inputs is treated. The test for whether a change is in scope is whether the change makes
the rule longer by naming something the rule did not name before: one kind of input, one file, one
word, one situation or one exception.

Before such a change, the author MUST look for a general rule that covers the new case together
with the cases the rule already covers. When a general rule is found, the change MUST state the
general rule and MUST delete, in the same change, the special cases the general rule covers. When
no general rule is found, the change MAY add the special case, and the commit message MUST name the
general rule that was tried and say which case the general rule fails to cover. For a branch in
code, a comment at the branch MAY carry the same two facts instead of the commit message, because
the reader of the branch meets the comment where the case is decided.

- A new case often shows that the existing rule named an instance instead of the class. A rule
  written for prose that a data file also breaks is such a rule, and the general rule names
  everything the reader takes as true.
- A general rule MUST NOT reach further than the reason of the special cases reaches. A case that
  the reason does not explain stays outside the general rule.

This policy exists because special cases accumulate. Each special case is cheap to add, and each
one leaves the next similar case uncovered, so the same defect returns in a form the rule did not
name. A reader has to know every special case to apply such a rule, and a reader who misses one
applies the rule too narrowly. A general rule covers the cases nobody has met yet and is shorter to
read. The cost is the time spent looking for the general rule, and the work of rewriting the rule
and the places that cite its special cases when a general rule is found. Two implementations of one
judgement in code are the subject of
[should/one-implementation-per-judgement](#cd2e1de9-ffe4-4915-8106-f274647c3b59). A new state or status is the
subject of [should/new-state-is-the-last-resort](#dd36234e-3ef3-4e0e-b5a2-6aa37e35cdf1).

This policy is enforced by review. A reviewer asks, for each added clause, exception, list entry or
branch, which general rule the author tried. No checker can tell a special case from a general
rule.
