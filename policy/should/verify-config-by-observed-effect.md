# Verify a configuration or deployed change by its observed effect {#3c9b12d0-b370-4b0d-bd8c-7f597ffb3749}

Level: SHOULD

This policy applies to any change whose effect lands in a running system rather than in the place
where the change was made. Such changes include a change to configuration (a service definition, an
environment variable, a runtime or kernel setting, a config file). They also include a change to
code or assets that reaches a running service through a build and a deploy, such as a binary, a
page a server serves, or a script sent to another host. A case is in scope from when an actor plans
such a change until the actor reports it as done.

Such a change SHOULD be reported as done only after its intended effect is observed in the running
system that its users reach.

- Before applying, decide how the effect will be observed.
- After applying, verify through that observation. The evidence is the system's effective state: a
  live config dump, resource usage, measured behavior, or the response the running service returns.
  The edited file, the exit code of the apply step, a merged commit, a marker that names the
  deployed commit, and a message that the service started are not the effect.
- A change that reaches the running system through a deploy is observed after the deploy has landed
  there, on what the running service itself returns. For a change to a user interface, that is the
  page and the data the running server serves to the page. Where the deploy leaves a marker that
  names the deployed commit, the marker and the served response are both taken. The marker shows
  that the deploy ran, and the served response shows that the running service took the change.
- While the effect cannot yet be observed, for example because the deploy has not landed, the change
  is reported as merged or applied and not yet verified, with the observation that remains. The
  change is reported as done after that observation is made.

This is the canonical effect-verification rule. The same standard governs observations made while
diagnosing ([should/diagnose-by-isolation](#a7a2e027-0116-4944-868f-8894958ee7d8)) and while
proving a claimed fix ([should/dont-guess-write-tests](#bcdf2c79-9dc3-4a36-95cf-5ce5e6e83548)). An
exit code or "it started" is never the effect.

This policy exists because the apply step can report success while the intended effect is absent
from the running system. Editors fail to save, daemons ignore unknown keys, fallbacks mask failures,
and deploys land after the merge, all silently. In measured cases an edited unit file was never
saved, and a service started successfully while running on a fallback compute path far slower than
the one it was configured for. In another, a change to the order of a page's output panel was
reported as done once its commit was merged. The operator opened the page before the deploy had
landed on the serving host and still saw the old order. Obeying costs one observation of the
running system per change, and a wait for the deploy where one lies between the merge and the
system.

This policy is enforced by review of any change that touches configuration or reaches a running
service through a deploy. The reviewer asks which observation of the running system showed the
effect, and a change reported as done without naming that observation is not done.
