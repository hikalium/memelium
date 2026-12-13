# Logs are recorded literally {#e4fce6d6-7156-4bed-89c3-c16ed4a5560f}

Level: MUST

This policy applies to every log. The logs are the three records below, which exist so that
what happened can be examined afterwards and are not handed to an agent as instructions or
material:

1. The runtime event log: the lines for agent and chat generation, steps and reasoning
   (`events.jsonl` under the store's `logs/`).
2. The systemd journal and the console: everything the lamalium services and the measurement
   tools write to standard error, including the lines of agents that have no binding.
3. The measurement records: the result lines that the benchmarks and the load replay write.

No other record is a log. Task state, permission grants, message queues, role prompts,
observations returned to a model, and the text in a task's working directory are not logs.

A log MUST record the text it receives literally. It MUST NOT alter or drop any part of the text
because the part looks like a secret. A program SHOULD NOT write a secret it holds itself to a log.

This policy exists because information lost from a log cannot be recovered, and no method decides
perfectly what is a secret.

This policy is enforced by reviewing log writers for anything that alters or drops received text.
