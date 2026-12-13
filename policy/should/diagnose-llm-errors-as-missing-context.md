# Diagnose an LLM's wrong decision as a missing-context problem first {#7a48bdb2-2dde-4a17-b2a1-a51fbe19a059}

Level: SHOULD
Scope: any time an agent/model in this system makes a wrong or puzzling decision and you are
deciding how to fix it (harness changes, prompts, roles, tools). Complements
[should/diagnose-by-isolation](#a7a2e027-0116-4944-868f-8894958ee7d8) (diagnose by isolation; verify
the effect). The premise throughout is that the model is an untrusted, fallible component.

When an LLM does the wrong thing, resist the two easy explanations -- "the model is too weak" and
"the instructions weren't explicit enough" -- and the short-circuit fixes they invite (swap to a
bigger model; bolt on another "do not do X" rule; hand-hold the exact steps). Those treat a symptom
and usually recur.

First ask: did the model actually have the information it needed to decide correctly, in its
context, at that step, in a usable form? Very often the model is reasoning soundly over what it can
see -- it simply could not see something it needed:
- an invisible contract/constraint (e.g. the device only serves a binary at
  `target/<musl>/release/<bin>` -- the agent built into a subdirectory because that path was never
  shown);
- the real current state (it edited a file from a hallucinated memory because the actual bytes
  weren't in front of it -> show the file every step);
- the specific error/cause (a generic "build failed" vs the actual `format!`-brace diagnostic);
- the result of its own action (it didn't know a step failed because the feedback wasn't surfaced).

The right fix is then to deliver the right information at the right time -- surface the contract,
the current state, the precise error, the consequence -- into the prompt/observation, rather than
constraining the model with more prohibitions or escalating the model tier. A `do-not-X` rule
patches one path; making X's reason visible lets the model get the whole class right.

Only after you've confirmed the needed information was present and usable should you attribute the
error to model capability -- and even then, prefer changing what/when information is delivered
before changing the model.

Rationale: this system treats the model as a fixed, fallible processor; our leverage is the
information we feed it and when. Most "the model is dumb" failures here were actually "we didn't
give it what it needed, when it needed it." Worked example: agents failed to bootstrap a Rust
project not from incapacity but because the deployment-path contract was invisible; the fix was to
show the contract, not to forbid `cargo new`.

Enforcement: code/design review. Before merging a fix that swaps the model or adds a prohibition, a
reviewer asks: "what information was missing from the model's context at that step, and have we
delivered it?" If that wasn't checked, the diagnosis isn't done.
