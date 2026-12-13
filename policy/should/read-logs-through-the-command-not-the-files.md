# Read logs through the command, not the files {#fd25695f-ed33-428a-8f8a-9269826428f9}

Level: SHOULD
Scope: anyone analysing runtime logs -- human operators, top-level assistants and their
subagents, and any tooling that consumes the event history -- of a system that supplies one
reading command for those logs.

When analysing logs, data SHOULD be obtained through the reading command the system supplies, and
SHOULD NOT be gathered by opening the log files directly with `cat`/`grep`/`jq` or a
file-reading tool.

Rationale: the command is the single reader that already solves what ad-hoc file reads get wrong
each time -- it merges every source into one timeline, normalises timestamps, applies the adapter
for archived formats, and filters by the units the system counts in. Direct file reads
re-implement that badly: segments get stitched in the wrong order, relative timestamps are misread
as absolute, an archived format is misparsed, and each analysis invents its own one-off pipeline.
Funnelling every consumer through one reader also keeps the on-disk layout free to change without
breaking analyses.

Deviation: direct file reads remain appropriate where the command has no view -- gauge files
(those are [should/state-gauge-vs-event-log](#1396fcd5-fec0-4bb5-997d-fde4d43d10ae) gauges, not logs), payload bodies the unified
timeline does not carry, or debugging of the reader itself. Note the reason, per the should-level
contract.

Enforcement: convention (operator/assistant discipline). A reader that is pointed at an empty or
unset root prints zero events, which must not be misread as "no activity"
([should/check-the-channel-before-claiming-absence](#5b45b185-fcc4-4f98-8af3-7a844c696187)).
