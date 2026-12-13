# When an agent misbehaves, suspect the harness -- prompt and implementation -- before the model {#7cd67eb9-4848-43d5-ad81-60d74988f133}

Level: SHOULD
Scope: diagnosis of any agent behaviour that deviates from instructions (worker loops, bench
trials, steer non-compliance) -- by operators and by the harness's own improvement work.

When an agent does not do what it was told, the diagnosis SHOULD start from the harness's own
side of the exchange -- what the model was actually told, and what the harness actually
returned to it -- before attributing the behaviour to model capability, model size, or model
"tendencies". Blaming the model is the easy hypothesis: it ends the investigation exactly
where the fixable defect usually lives.

Concretely, before concluding "the model can't do this":

- Read the actual prompt from the logs (the prompt field of the generation-start event), not the
  template in the source.
- Read the actual tool responses the model received. A repeated "invalid" call is evidence
  about the harness's contract as much as about the model: the model may simply be retrying
  because the tool did not return what its documentation promised, or the response did not
  say what a reasonable caller needed next. Verify the implementation against the contract
  before verifying the model against the instructions.
- Check every capability claim: does each advertised tool exist and is it usable on this task?
- Check every stated precondition: is each demanded step (build, commit, re-check) actually
  satisfiable with the granted tools? An unsatisfiable demand forces a loop -- the model has no
  legal exit, so it repeats the only forward action it knows.
- Check timing: is required information present at the decision point, or did it appear only
  earlier/later in the window? (sibling policy [should/diagnose-llm-errors-as-missing-context](#7a48bdb2-2dde-4a17-b2a1-a51fbe19a059):
  errors are usually missing context, not missing intelligence).
- Ask before asserting: when calls repeat, ask what the model expected and what differed, and
  record its answer. If the harness already collects such reports, read them before diagnosing
  the repetition; they are primary evidence for contract defects.
- State conclusions as measured mechanisms, never as model psychology. "Reward loop",
  "laziness", "habit" and similar motive-words are not findings -- name the concrete
  request/response mismatch you measured, or instrument until you can
  ([must/no-opaque-jargon-churn](#58b167c4-cbee-4150-83f8-5854349385ff)'s ban on undecodable jargon
  applies to diagnoses too).

Rationale (measured on a coding bench): the bench rose with no model change -- every fix was
removing a prompt lie. The prompt advertised the run tool on tasks that had no shell (models
obediently chased cargo and run until stuck), taught cargo-init lore while forbidding the working
alternative, and gated the completion claim on "fully working and builds" on tasks with no build
(trials wrote a correct deliverable, then re-wrote it in a loop because the stated done-condition
was unsatisfiable). Each of these had previously been mis-read as a model-capability ceiling.

Enforcement: convention at diagnosis time. Tests pin verifiable prompt claims about available
tools and achievable conditions; new claims join that test set.
