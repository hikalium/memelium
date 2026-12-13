# Secrets are never delegated to subagents {#b38a7a70-4343-44a5-8f40-c7fc9c6e0d87}

Level: MUST NOT

This policy applies to every secret, meaning every value that grants authority a task was not given
and stays valid beyond the task. A secret inside a log is governed by
[must/logs-are-recorded-literally](#e4fce6d6-7156-4bed-89c3-c16ed4a5560f) instead.

A secret MUST NOT be made available to any agent or task other than the top-level assistant, which
is the agent in the session that holds the operator's channel. A subagent that needs a credentialed
action MUST ask the top-level assistant, which performs the action without revealing the secret.

This policy exists because a subagent that holds a credential can act as the operator, and a
credential that has been read cannot be recalled.

This policy is enforced by keeping secrets where subagents cannot read them, and by reviewing what
tasks receive.
