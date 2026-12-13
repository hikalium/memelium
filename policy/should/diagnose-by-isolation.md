# Diagnose by isolation -- one variable at a time {#a7a2e027-0116-4944-868f-8894958ee7d8}

Level: SHOULD
Scope: anyone (a human, an assistant, an agent) debugging a failing behavior in the system --
especially OS/sandbox/service-manager/cgroup/namespace failures, where "it started" rarely means
"it worked".

When a thing fails or misbehaves, the diagnosis SHOULD proceed by isolation, not by guessing:

1. Change one variable at a time. Start from a known-good minimal configuration and add or
   remove a single factor per step until the culprit is identified. SHOULD NOT swap a whole set of
   options/flags/properties at once -- that conflates causes and you learn nothing about which one
   mattered. Build a deterministic, minimal reproduction (e.g. a probe that exercises just the
   suspect) in preference to an end-to-end run with many moving parts and a slow/non-deterministic
   loop (an LLM step, a full task).

2. Default to "my config is wrong," not "the environment is broken." Most failures of this kind
   are self-inflicted (a cross-mount bind, a wiped path, a stale drop-in, an idle agent), not a
   platform limitation. Exhaust the isolation steps above before concluding something is
   unsupported.

Companions -- the other halves of a sound diagnosis, each its own policy:
- confirm every step by its observed effect, never an exit code / "it started" --
  [should/verify-config-by-observed-effect](#3c9b12d0-b370-4b0d-bd8c-7f597ffb3749);
- consult the version-matched authoritative documentation before theorizing --
  [should/consult-specs-via-knowledge](#54763784-8cec-401c-a9ce-bf8f07c46f99);
- prove a suspected cause with a test or a direct observation, not reasoning alone --
  [should/dont-guess-write-tests](#bcdf2c79-9dc3-4a36-95cf-5ce5e6e83548).

Rationale: the painful debugging episodes of a sandboxed system (a resource slice that silently
does not apply, a namespace exit failure, a network isolation option that is a no-op under the
container manager) are each prolonged by changing several things at once and/or trusting an exit
code instead of the effect. Isolation + effect-verification + version-matched docs find each in one
pass.

Enforcement: convention, code review and agent startup instructions that reference the policies.
An isolated sandbox diagnostic provides a concrete way to test one property independently.
