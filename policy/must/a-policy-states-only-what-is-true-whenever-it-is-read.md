# A policy states only what is true whenever it is read {#7b2af2be-05d4-47fa-8c20-ba48537e4106}

Level: MUST

This policy applies to every policy file in the policy corpus. The policy corpus has the two roots
that [must/a-policy-is-written-by-the-recorded-procedure](#0c669784-f5a2-46be-8cf1-eaeaa283edd2)
names, and this policy covers the files under either root. Within a policy file this policy covers
the normative statement, the Level line, the paragraph that says when the policy applies, the
paragraph that gives the reasons, the paragraph that says how the policy is enforced, and every list
or table the policy carries. Three kinds of text are outside this policy. The three kinds are a
commit message, the documentation tree, and a dated analysis record. Each of those three kinds
records a moment, and recording a moment is what each of those three kinds is for. This policy is a
companion to [must/delete-superseded-docs](#9fe3498f-9b37-4ac0-b1f5-0498ef04d7c1). The companion
policy deletes a description once the description has stopped being true. This policy governs the
writing that decides whether anyone can later see that a description has stopped being true.

A policy MUST state only what is true whenever it is read. The rule a policy states, the cases the
rule binds, the exceptions the rule admits and the test that decides a case MUST be written in
terms that do not depend on the present state of the system. The present state of the system
means the present shape of the implementation, the present contents of the tree, and the present
makeup of the fleet.

A rule MUST be grounded in a mechanism, not in a count. A mechanism says what breaks, in what order,
and who bears the failure. That account is the whole of why the rule holds. A quantity that was
observed once is evidence that the mechanism operates in this system, and such evidence belongs in
the dated record, next to the date of the observation. Examples of a quantity observed once are how
many times something happened, what share of a population it was, how long it took, and how many
lines or files or bytes were involved. A policy that reads correctly without the quantity MUST be
written without the quantity.

When one particular event is the ground of a rule, the policy MUST point at the event with a stable
identifier ([should/reference-by-stable-identifier](#594cda8b-b440-4ddf-9dbc-92e58b1fa32d)). The
stable identifier is the hash of the commit that carries the event, or the UUID anchor of the dated
analysis record that holds the accounting. The quantities live in the record that identifier points
at, beside the date the quantities were measured on and the channel the quantities were measured
through. In the dated analysis record a reader can weigh the quantities, and a later measurement can
correct the quantities.

A policy MUST carry what was decided and MUST NOT carry the fact that deciding happened. Who
settled a question, on what day, in answer to what, and what the person said while settling the
question are not the rule, and a policy states the rule. A record of who decided and when belongs
in the commit that carried the change. The commit is where a reader who wants that record will
look, and in the commit the record stays attached to the exact edit the record explains. Written
into the policy instead, the record of who decided does two things at once. The record grows a
chronicle inside a document that is supposed to hold none. The record also puts a claim of
authority in front of a reader who came for a rule. The sentence is then obeyed for who said it
rather than for what the sentence requires. The policy MUST restate the substance in its own voice
and leave the history in the history.

This policy does not reach a rule that requires a ruling. The sentence "This exception is open
only where a ruling covers that specific case" describes a mechanism the reader has to satisfy,
not an event that happened once. The sentence is as true tomorrow as today, and the sentence
stays.

A date on the quantity does not exempt the quantity. A sentence that fixes a count to a named past
moment, such as what a sweep of that day covered or what a directory held at audit time, stays
true as a sentence forever. Staying true as a sentence is exactly what makes such a sentence look
safe to leave in place. What the sentence does is put the size of one past moment in front of a
reader who came for the rule. The reader has no way to tell whether that size still describes
anything, and the reader weighs the size as if the size still described something. The date MUST
stay with the quantity. The date and the quantity MUST sit together in the record the identifier
points at, which is the record whose job is to hold the date and the quantity.

One question decides where a passage belongs. Would the rule be different if the number, or the
list, were different tomorrow? If the rule would be different, the passage is normative and
belongs in the policy. If the rule would not be different, the passage is a sample of one moment
and belongs in the record a stable identifier points at.

A number MUST NOT stay in a policy unless the policy itself rules the number in. This rule is about
the quantity itself, whether the quantity is written in digits or in words. A quantity written in
words is still a quantity, and writing a quantity in words rather than in digits does not take the
quantity out of this policy. The digit scan of the policy gate reads digits only, so a quantity
written in words is left to review. Having been measured does not rule a number in, and being small
does not rule a number in. There are two cases in which a policy rules a number in.

- The first case is a threshold the policy itself sets. The number is the rule. Change the number
  and the system does something different.
  [must/no-unnamed-tuples-of-four-or-more](#3ea71b90-a6b8-4776-b5c1-c8329c4c6078) stops unnamed
  tuples at three elements.
  [should/externalize-embedded-assets](#847b99e6-d6ea-448e-800d-d912271f7440) puts a
  foreign-language string of about twenty lines into a file of its own. A threshold written in
  digits MUST be admitted by naming the threshold in the threshold list of this policy's Lean
  version and by nothing else. Setting a threshold is therefore an edit to that Lean file, which
  sits beside this file in `must/`, and an edit to that Lean file is a reviewed decision.
- The second case is an allowlist, or any other listed set, that the policy itself grants. The
  list of admitted code points in the Lean version of
  [should/checked-in-text-stays-in-a-ruled-character-set](#25d130be-f5d9-47aa-a4f4-34ada9956889)
  is the worked instance. A policy carrying such a list MUST state, in its own words, that the
  list sitting there is the approval mechanism. The policy MUST also state that an entry is
  granted by a reviewed edit to that file and by nothing else. That statement is what separates a
  grant from a copy of whatever the tree happened to hold on the day the policy was written.
  Without that statement the grant and the copy read identically, and only the grant stays true.

A value the implementation owns MUST be named, never copied. When the number lives in a constant
in the source, the policy MUST say which constant holds the number and stop there. Examples of
such a number are how many identical calls trigger an inquiry, how many characters a digest field
keeps, and how long an alert waits before repeating. Copying the value into the policy gives one
number two homes and gives the reader no way to tell which home rules. A reader who finds the two
homes disagreeing cannot say whether the implementation drifted or the policy set a bound the
implementation is breaking. Naming the constant leaves one home, and a later ruling can then move
the value without an edit here.

A record that the check was run is not part of the policy that requires the check, and MUST NOT
be written into the policy. A line saying a sweep judged so many files and found no violation
states no rule, admits no exception, and decides no case. Such a line is the receipt of one run.
Receipts live in the commit that produced the receipt and in the history that keeps that commit,
where a reader can see which run happened and in what order. A policy that accumulates receipts
becomes a chronicle of its own enforcement, growing by one line per sweep. A chronicle of that
shape is what [must/delete-superseded-docs](#9fe3498f-9b37-4ac0-b1f5-0498ef04d7c1) asks the tree
not to carry.

Some numbers are outside this policy from the start, because such numbers are not observations of
this system at all. The numbers outside this policy from the start are the following three kinds.

- A stable identifier is outside this policy. Examples are the date that names a record or an
  event, a commit hash, a UUID anchor, a section number, an RFC number, a Unicode code point, a
  version, and a digit inside a path or an identifier. Such a date points at one moment and at
  nothing else. A date written beside a measured quantity is a different thing and is not a stable
  identifier. Such a date labels the measurement, and the measurement MUST still move to the record
  the identifier points at.
- A number that is part of a name or of a protocol is outside this policy. Examples are a
  permission mode, an HTTP status, the ordering prefix of a systemd unit, and a port number.
- A fact about the world rather than about this system is outside this policy. Examples are what
  a standard requires, what a tool does, what an interface admits, and what arithmetic makes
  possible or impossible at a given size. Such a fact is as true tomorrow as today, and the
  citation or the derivation beside the fact is what makes the fact checkable.

The threshold list in the Lean version is the admission mechanism for the thresholds a policy
sets, not a summary of the thresholds. The digit scan of the policy gate, which enforces this
policy, reads digits. A digit cannot show the scan whether the digit is a bound a policy sets or a
count somebody once observed. That difference lives in what the sentence means. With the threshold
list in the Lean version, the scan does not have to judge what a number means, and only checks
whether the number is listed. A run of digits in a policy body is admitted when an entry of the
threshold list in the Lean version names the run. The scan also admits the shapes the three kinds
above describe, a list label, a lone zero, and a ratio written with a slash. The scan rejects every
other run of digits. Because the threshold list in the Lean version sits beside this file in
`must/`, granting a threshold is an edit to a `must/` policy. An edit to a `must/` policy routes
every new number in the corpus through a reviewed human decision
([must/sudo-and-policy-authority](#2d229898-5495-4035-a6a5-67be3463e56f)). The construction is the
same one
[should/checked-in-text-stays-in-a-ruled-character-set](#25d130be-f5d9-47aa-a4f4-34ada9956889) uses
for its admitted code points. The entry, not the measurement, is what makes a number normative.

The threshold list is the type `PolicyDigitThreshold` in the Lean version of this policy, and each
name in that type is one threshold this corpus writes in digits, given with the policy that sets
the threshold, the value in digits and what the value bounds.

This policy exists because [must/delete-superseded-docs](#9fe3498f-9b37-4ac0-b1f5-0498ef04d7c1)
deletes a description once the description has stopped being true, and the deletion can only fire
on staleness that somebody can see. A quantity inside a policy never looks stale. The sentence
reads exactly the same whether the tree still matches the sentence or drifted away from the
sentence long ago. Nothing ever prompts the deletion
[must/delete-superseded-docs](#9fe3498f-9b37-4ac0-b1f5-0498ef04d7c1) would require, and the
number keeps being quoted. This policy and
[must/delete-superseded-docs](#9fe3498f-9b37-4ac0-b1f5-0498ef04d7c1) are halves of one rule.
[must/delete-superseded-docs](#9fe3498f-9b37-4ac0-b1f5-0498ef04d7c1) acts after the fact, and
this policy keeps the fact from being written. Only this half can be applied at the moment the
sentence is typed. That moment is the only one at which the writer still knows that the number was
an observation rather than a decision. A policy also carries a weight a design document does not.
A policy is shown to people as the reason they must do a thing, so a premise inside a policy is
argued from rather than checked. An expired premise is argued from exactly as hard as a live one.

This policy is enforced by the digit scan of the policy gate and by review. The digit scan reads
policy bodies for digit runs and admits only the shapes this policy names. The scan skips fenced
blocks and inline code, using the same readers the documentation gate uses. The threshold list in
the Lean version supplies the allowed thresholds, and only a reviewed edit to that list admits
another threshold. Review covers what the scan cannot judge. The scan cannot judge quantities
spelled in words, a record of who decided and when, whether a number is a threshold or an observed
count, and whether a list grants authority or copies another source. A digit scan that passes does
not settle any of the questions review covers.
