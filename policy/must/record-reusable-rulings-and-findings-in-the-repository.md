# Record reusable rulings and findings in the repository {#d4ba397a-e363-4890-a95f-025c6b764820}

Level: MUST

This policy applies to every assistant or person working on a repository who receives an operator
ruling or correction, or who establishes a finding that affects later work. Examples of such a
finding are a pitfall of a tool or a host, a measured cause, and a design decision. The test for
when this policy applies is one question. Would a later reader without today's conversation act
differently for knowing the ruling or finding? If the answer is yes, this policy applies.

Such a ruling or finding MUST be reflected in the appropriate version-controlled file and
committed before the work that received or established the ruling or finding is reported
complete. An existing record that already states the ruling or finding MUST be cited instead of
duplicated. A private note, a scratch file or the conversation alone does not satisfy this rule.

The record MUST go into the document that owns the subject. Which document owns the subject
depends on the kind of record.

- A norm goes into the policy corpus, written by the procedure the project records for writing
  a policy
  ([must/a-policy-is-written-by-the-recorded-procedure](#0c669784-f5a2-46be-8cf1-eaeaa283edd2)).
  When leaving a norm out causes immediate harm, an early notice of the norm also goes into the
  assistant's startup instructions. Examples of immediate harm are losing data, breaking the
  deployment, exposing a secret, and rewriting history that other people hold.
- A fact about a procedure, a tool or a host goes into the procedure documents.
- A description of the current design and a description of future work go into the two halves of
  the documentation tree and stay apart
  ([must/docs-design-plan-split](#cc26dcfb-b6ea-420c-9a37-e63f3006f4fb)).
- An analysis conclusion goes into the dated analysis records.
- Raw observations and trial notes stay in the untracked notes of the investigation.

The directory that holds each kind of record is the repository's own rule, and the directories are
recorded in the project's enforcement table, in the entry for this policy. A description that the
new record makes obsolete MUST be replaced
([must/delete-superseded-docs](#9fe3498f-9b37-4ac0-b1f5-0498ef04d7c1)).

- Private notes about the ruling or finding MAY point to the repository record. A private note
  MUST NOT stand in for the repository record.
- An actor without authority to edit the destination MUST finish its own part by returning the
  proposed text to the authorized actor responsible for recording the text. The authorized actor is
  whoever holds the right to write to that destination under the repository's own authority rules,
  which for a policy at the MUST level means a decision by the operator
  ([must/sudo-and-policy-authority](#2d229898-5495-4035-a6a5-67be3463e56f)). The duty to record then
  moves to the authorized actor and stays open until the record is committed. The recording actor
  MUST settle any check that fails on the way, because whoever meets a failing check settles the
  failure
  ([must/a-failing-check-must-be-fixed-whether-or-not-it-is-yours](#729999c7-c0b7-45a4-8782-b69360b79772)).
  The recording actor MUST also follow the recorded procedure for writing a policy
  ([must/a-policy-is-written-by-the-recorded-procedure](#0c669784-f5a2-46be-8cf1-eaeaa283edd2))
  before committing a policy change. The recording actor MUST NOT bypass a lock another actor holds,
  and MUST NOT bypass the authority
  [must/sudo-and-policy-authority](#2d229898-5495-4035-a6a5-67be3463e56f) requires.

This policy exists because private notes and conversations can disappear and do not provide a
version-controlled record that later readers can find and review. Without that record, the same
ruling is asked for again or the finding is missed. The cost of obeying is updating the appropriate
document, reviewing and checking the change, and committing the change. A passing remark that
changes no later reader's actions does not meet the test above and is outside this policy. A
description that a finding makes obsolete is replaced under
[must/delete-superseded-docs](#9fe3498f-9b37-4ac0-b1f5-0498ef04d7c1).

This policy is enforced by review. The policy and documentation gates check the form of what is
written. Whether a ruling was recorded at all is what the operator and later readers verify by
locating the repository record.
