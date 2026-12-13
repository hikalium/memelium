# Current state is a gauge; the event log records only changes {#1396fcd5-fec0-4bb5-997d-fde4d43d10ae}

Level: SHOULD
Scope: anything that records or exposes the runtime state of agents, the scheduler, devices, tasks,
or the request queue -- status writers, the UI and its feed, event log writers, metrics endpoints,
dashboards.

Keep two kinds of data strictly separate:

- Current state = a gauge. "What is true right now" (an agent's state, a device's up/down, a
  heartbeat, queue depth) is a value that is overwritten in place and polled on demand. It lives in
  a snapshot the reader pulls -- a status file, a metrics endpoint, a tree snapshot the UI reads.
  The UI must read current state from a gauge, never reconstruct it from the log.
- Event log = state changes + discrete events only. The append-only time-series (an agent's event
  log, the scheduler's event log, the feed) records transitions (idle->busy, became paused,
  finished, verified, device went up/down, an error) and one-shot events (a step, a steer, a bind)
  -- never a per-tick snapshot of the current state.

Rationale: replaying current state into the append-only log every loop is pure noise that nothing
consumes and that grows without bound -- a single agent log fills with idle/paused lines until it is
large enough to slow every read, parse and time-reconstruction, with the real transitions buried
among them. A gauge is O(1) to read and always current; a change-only log is small and is exactly
the history you want.

Litmus test. Before emitting to the event log, ask: "Is this a change or a one-shot event, or am I
re-stating something already true on the previous tick?" If it's the latter, write/overwrite a gauge
instead (and expose it at the metrics endpoint). Before reading current state, ask: "Am I polling a
gauge, or scanning the log?" -- it must be the gauge.

Complements [should/diagnose-by-isolation](#a7a2e027-0116-4944-868f-8894958ee7d8) (verify the
effect) and the design rule that max-verbosity logging is for events, not for re-stating state.

Enforcement: review at the emitting and the reading site, using the litmus test above; where the
split stands for each writer and reader is what the design documents record.
