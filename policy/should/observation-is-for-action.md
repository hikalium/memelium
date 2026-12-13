# Observation is for action {#8f7919e9-b313-4b76-8cf9-6038ab39d979}

Level: SHOULD

This policy applies to all work by agents and human operators whenever gathering information to
decide or execute a next step.

You SHOULD gather information in order to act or decide; observation that does not change what
you do next is wasted motion, and acting includes halting an invalidated plan to replan from the
goal. Watch for the four situations below, and when you catch yourself in one, take the paired
action.

- Once you know enough to act, act. When you are still gathering after you already have what the
  next decision needs, stop gathering and take the step -- or state the decision outright ("it
  already holds", "not needed", "do this next"). Certainty is never total; act on what is
  sufficient.
- When an observation disproves a premise of your plan, stop and replan from the goal. When you
  see that the reason behind a planned target, order, or constraint no longer holds, halt the
  affected steps, rebuild the plan from the goal, and report the broken premise if the plan was
  delegated. Carrying out steps whose premise just failed discards the observation.
- Do not re-examine what you have already seen. When you catch yourself looking again at
  something unchanged since you last read it, use what you already know instead of fetching it
  anew.
- When nothing is changing, change what you are doing. When a run of attempts produces no change
  -- or you are restating the same plan rather than executing it -- switch to a different
  concrete action, conclude the item, or stop.

This policy exists because two opposite traps waste work: mistaking looking for doing while
nothing moves, and continuing a mechanical plan after an observation has already invalidated it.
Naming concrete situations and paired actions turns the principle into behavior you can catch
mid-work. Stopping observation early carries the risk of missing a critical fact, so this policy
pairs with
[should/measure-window-preconditions-before-the-window](#09ecebe1-7fab-46af-b8ce-739ab2ac9a1c)
(which requires verifying branch-deciding preconditions before costly or operator-interrupting
work), [should/diagnose-by-isolation](#a7a2e027-0116-4944-868f-8894958ee7d8) (diagnose by
isolation), and [should/dont-guess-write-tests](#bcdf2c79-9dc3-4a36-95cf-5ce5e6e83548) (verify
with a test).

This policy is enforced by self-review during work and review of execution reports; a runtime
stuck detector partially enforces the fourth rule by prompting the actor to check expectations
when repeated identical calls make no progress
([should/suspect-the-prompt-before-the-model](#7cd67eb9-4848-43d5-ad81-60d74988f133)).
