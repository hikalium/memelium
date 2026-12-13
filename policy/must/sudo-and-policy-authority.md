# OS sudo and policy authority are human-rooted {#2d229898-5495-4035-a6a5-67be3463e56f}

Level: MUST

This policy applies to any project in which agents or automated services do work
on a host a human operates. The operator of that host is a human, and this policy names the
operator to say that the two authorities below stay with that human. This policy covers two
things, the superuser privilege of that host and the authority to change the policy corpus. The
corpus has two roots, `policy/` and `project_policy/`, and each root holds one directory per
level. The `must/` directory of a root holds the absolute requirements. A case is in scope when an
actor is about to use the superuser privilege, and when an actor is about to change a policy file
in any root. For a policy in a `must/` directory, this policy governs who decides the change and
what authority the change rests on. This policy does not govern who types the edit.

The superuser privilege of the host MUST stay with the operator.

- The operator is the only one who may exercise the privilege.
- The privilege MUST NOT be granted to any agent, assistant, service or delegated actor.
- Automated tooling and agents MUST NOT invoke the privilege. A non-interactive call, which fails
  outright instead of asking the human for a password, is still an invocation. So is a call made
  only to test whether the privilege is available.
- Tooling or an agent MAY prepare a privileged host operation, which means writing down the exact
  artifact and the exact command. The operator MUST be the one who runs the command.

Top-level authority over the corpus means the authority to write to a policy file at all. The
operator holds that authority, and the operator MAY delegate that authority to another
actor for a bounded period. A change to any policy file MUST rest on top-level authority. A change
to a policy in a `must/` directory MUST rest on an explicit decision by the operator as well,
because delegated authority does not carry that decision.

- The operator decides that the text of a `must/` policy changes, what the text will say,
  and how far the decision reaches.
- Carrying a decided change into the file MAY be done by an assistant.
- An edit that no such decision covers MUST NOT be written into a `must/` directory at all,
  however the edit is typed.
- An actor holding top-level authority only by delegation MUST NOT write a policy into a `must/`
  directory on that actor's own authority.
- An actor that reads the corpus without holding top-level authority MAY propose a change and MUST
  NOT write the change.

This policy exists because the final safeguard of the system is a privilege only a human can
exercise. The absolute requirements therefore cannot be weakened on the decision of any automated or
delegated actor. What this policy binds is the judgment behind a change and the authority the change
rests on, not who types the change. So letting an assistant type a change the operator has already
decided costs nothing, while an actor deciding for itself what an absolute requirement says is what
this policy refuses.

This policy is enforced by the operating system and by change control. The privilege configuration
of the host grants the superuser privilege to the operator only, so an actor that reaches for
the privilege is refused by the host rather than caught in review. A change to any policy file is a
commit in the git history, which records what changed and who made the change, and human review
reads that history.
