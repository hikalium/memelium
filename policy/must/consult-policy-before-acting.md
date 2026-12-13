# Consult the policy database before acting {#590ee0aa-a47b-4e99-96cc-acb187343617}

Level: MUST

This policy applies to every action of an agent that can read the policy corpus, through the policy
tools or through the files, whatever the agent's role. In this corpus an agent is any actor driven
by a language model, and an assistant is the agent that talks with the operator directly. The policy
corpus is what this policy calls the policy database. An action is in scope when the action is
consequential. An action is consequential when the effect of the action reaches outside the agent's
own working directory or outlives the current step. The consequential actions include the five
below, and the test in this paragraph decides any action the five do not name.

- The action writes a file outside the working directory.
- The action uses the network, including a request that only reads.
- The action changes version control by a commit, a push, a branch or a rewrite of history.
- The action affects another agent or task by a message, a grant or a stop.
- The action starts a command whose duration is not bounded by the step.

An action is outside this policy only when two conditions hold together. The effect stays inside the
working directory, and the agent can undo the action within the same task. An action that cannot
be undone is consequential even when the effect stays inside the working directory. Examples of
such an action are deleting a file and overwriting a file whose earlier content is recorded
nowhere else. This policy requires no lookup before an action that is not consequential, and the
task's own instructions govern such an action. When a lookup finds a policy that applies, that
policy governs the case from that point.

This policy is the root rule. Before taking a consequential action, an agent MUST check whether a
policy governs the action. The policies are searchable from inside the harness, so the agent does
not have to remember the policies.

- The agent MUST use the policy search interface or the policy listing interfaces, or MUST read
  the policy files directly where neither interface is in reach. The names of
  the search interface and of the listing interfaces are recorded in the project's enforcement
  table, in the entry for this policy. The search interface searches titles and bodies for a term
  related to what the agent is about to do. Examples of such a term are "commit", "network",
  "sudo", "delete" and "timeout". The listing interfaces show every policy identifier, level and
  title, or list the policies of one level, which is MUST, SHOULD or MAY.
- When a policy applies, the agent MUST follow the policy. A MUST is binding. A SHOULD needs a
  good reason to deviate. A MAY is a permitted option.
- The agent MUST NOT act from memory on anything that could touch files outside the agent's
  working directory, the network, version control, other agents or tasks, or long-running
  commands. The agent MUST look the policy up first.

This policy exists because an agent that never consults the rules violates the rules by omission.
A lookup on demand makes the whole policy corpus reachable at the moment of decision, instead
of hoping the policy corpus was memorized. The cost of obeying is one tool call and one step's time
per consequential action, paid even when the lookup finds nothing. Consulting is always available
and needs no grant.

This policy is enforced by a reminder and by review. The harness puts a reminder of this policy
back into the prompt whenever an agent has gone many steps without any policy lookup, so the rule
resurfaces on its own. The steps an agent takes are recorded in the task's history, and review
reads that record. Review looks at whether the work followed the policies that governed the
actions taken. Whether the work followed a given policy is judged by the checks of that policy.
