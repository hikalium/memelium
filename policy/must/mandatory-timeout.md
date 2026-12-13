# Every tool / subagent execution has a timeout {#b6db66e9-e37c-4545-bcdd-3b5f0eaf7d6a}

Level: MUST

This policy applies to the agent runtime, and within the runtime to every tool execution and
every subagent execution. A case is in scope when the runtime starts work on behalf of a task and
a parent waits for the work to finish or to produce the next result. Examples of such work are a
command, a tool call, and a delegated task. A long-lived stream is in scope. Examples of a
long-lived stream are a log follower, a heartbeat channel, and a process that answers requests.
The timeout of a long-lived stream is an idle timeout. An idle timeout bounds the interval between
two received events or data chunks, not the total duration. Two kinds of case are outside this
policy. The first kind is work the runtime does not wait on, such as a detached service handed to
the supervisor. Such work is governed by the project's own rules for supervising the project's
services. The second kind is a wait that a top-level assistant runs on the host outside the
runtime. Such a wait is governed by
[should/operator-background-tasks-bounded](#ad87ba62-ff51-4ab6-9fe4-812e551359a8).

The runtime MUST resolve a timeout for every tool execution and every subagent execution before
the execution starts. The timeout on the call comes first, then the task's default timeout, then
the runtime's built-in default when neither is set. A default whose value is 0 counts as not set, so
the next source in that order applies. After the resolution, the runtime MAY lower the timeout to a
ceiling that the runtime holds for that kind of execution, such as the longest timeout a task lets a
call ask for. The runtime MAY raise a timeout of 0 seconds to the shortest positive timeout where
the mechanism that enforces the timeout would read 0 as no limit. The runtime MUST NOT run a call
for which no timeout resolved. There is no implicit "infinite". On expiry the runtime MUST apply the
action the parent chose, which is either to terminate and notify or to notify only. The runtime MUST
notify the parent either way. If the parent chose to notify only, the work keeps running after the
notification, and the parent MUST then either terminate the work or handle the next timeout of the
same work. Work that outlives the timeout MUST NOT be left without a party responsible for ending
it.

This policy exists because an autonomous system runs with nobody watching, so a silent hang, or a
livelock that keeps running without making progress, has nothing to catch the stall. The parent
waits, the task holds the task's resources, and no event ever reports that the work stopped
making progress. Bounded execution and mandatory notification are what turn a stall into an event
that reaches the escalation path. The cost falls on the parent. The parent has to choose a bound
before the work starts. A bound that is too short cuts a legitimate long run or interrupts the
parent for a false alarm. A bound that is too long delays the detection by as much as the bound
is too long. This policy accepts that cost because an unbounded wait is never detected at all.

This policy is enforced by the runtime and by review. The runtime resolves a timeout for command
execution and for delegated task calls in the order the statement above gives. Which of the three
sources the tool protocol can carry is recorded in the project's enforcement table, in the entry
for this policy. The runtime then arms a timer. Expiry triggers the configured action and the
parent notification. Review covers any new execution path and the idle timeout of every long-lived
stream. Review checks that the path goes through the same resolution and holds no unbounded wait.
