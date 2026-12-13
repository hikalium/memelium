# Probe a running service with the request its production caller builds {#6fcab5d2-cb47-4785-9f59-10aaa88568d6}

Level: SHOULD
Scope: every hand-issued request used to judge whether a running service is healthy -- `curl`
against an LLM backend, a one-off snippet against the chat surface or a daemon -- and every
conclusion, document, retraction or operator request derived from one. Sibling of
[should/diagnose-by-isolation](#a7a2e027-0116-4944-868f-8894958ee7d8) (diagnose by isolation): that
policy gives the method, one variable at a time, this one names the baseline the isolation starts
from -- the payload the production caller actually sends. Sibling of
[should/read-logs-through-the-command-not-the-files](#fd25695f-ed33-428a-8f8a-9269826428f9) (read
logs through the command): that governs reading a channel through its one reader, this governs
writing a request through its one builder. Neighbour of
[should/one-implementation-per-judgement](#cd2e1de9-ffe4-4915-8106-f274647c3b59) (one judgement, one
implementation): that policy governs a second implementation that lives in the repository and is
reviewed; this one governs the second implementation nobody reviews, typed into a terminal and
thrown away after it has already produced a conclusion. Distinct from
[should/prove-a-new-test-by-restoring-the-defect](#dc51afe9-5766-44fa-87ed-170ea49f7d85) (prove a
new test by restoring the defect): that policy proves a test by putting the defect back and reading
the failure; this one proves a symptom by sending the request the fleet sends. Both refuse evidence
gathered off the production path, one at build time and one against a live service.

A diagnostic request measures the request as much as the service. Every parameter the production
caller sends and the probe omits is a variable the probe introduced, and an omitted key is still
a value -- the server picks it. So a probe SHOULD be issued through the code the fleet itself uses
to build the request, and a finding SHOULD name the builder it went through.

Concretely, when diagnosing a live service:

- Send the request through the fleet's own builder: the payload builder for a completion, the
  payload builder for a streaming generation, the operation list a chat round posts. Reach first
  for the instruments that already share them; the project's own rule names them.
- Open the builder and copy every field when a hand-written request is unavoidable -- the
  backend-specific fields the builder sets (a reasoning switch, a keep-alive, a context window, a
  token ceiling at its reasoning multiple). Diff your body against the builder field by field
  before sending.
- Take each value from the source the production caller takes it from, including any computation
  it applies, rather than a number chosen for the probe. The project's own rule names those
  sources; a probe-specific value measures a request the production caller does not send.
- Reproduce the symptom once through the production caller (a worker generation, a bench trial, a
  chat round) before recording it as a fleet failure. A symptom only the hand-written request shows
  is a finding about the request.
- Put that reproduction ahead of every expensive consequence: ask the operator for sudo, request a
  rollback, publish a retraction or file an incident only after the production path has shown the
  same failure.
- List in the conclusion each field you could not copy, and read the result as a claim about
  those fields too. "I omitted the context window" belongs in the finding, beside the symptom.
- Land a probe that did find a real defect as an instrument sharing the builder
  ([should/one-implementation-per-judgement](#cd2e1de9-ffe4-4915-8106-f274647c3b59)), so the next diagnosis inherits the fields.

Rationale: an omitted context limit can let a server choose an allocation the production caller
never requests; an omitted reasoning switch can spend the output budget on text the server does
not return. Either makes a working service look broken when only the diagnostic request is
different. Reading and sharing the builder costs an inspection before diagnosis, and avoids
rollbacks and retractions based on a request the production path never sends.

Filed as should/ rather than must/ because nothing in the tree sees a curl typed into a terminal,
and a probe issued while a builder is itself under repair is a legitimate exception. Record which
fields the probe departed from and why, beside the finding.

Enforcement: diagnostic findings identify the request builder or caller they used and the fields
they could not copy. Tests pin the shared request builders and identifier-derived context windows;
supported instruments reuse those builders. A hand-written request remains a gap where an
instrument cannot yet expose the exact model-and-agent request for reproduction.
