# Attribute the cost to a mechanism before optimizing, and control the measurement's confounders {#5c04ed58-ab04-413a-aebb-a7b5a8c2df3f}

Level: SHOULD
Scope: any performance work -- latency, throughput, resource use -- in the harness, the UI, or
host tooling. Companion to [should/dont-guess-write-tests](#bcdf2c79-9dc3-4a36-95cf-5ce5e6e83548)
(prove it, do not guess) and
[should/verify-config-by-observed-effect](#3c9b12d0-b370-4b0d-bd8c-7f597ffb3749) (verify by the
observed effect), which require proof but do not say how to keep the proof honest.

Name the mechanism you believe is costly and measure it directly before writing the fix; then take
the primary evidence from a measurement whose confounders are controlled.

- Attribute first. A profile, an strace, a targeted bench, or a server-side A/B that isolates the
  suspected mechanism. Only after the cost is attributed does the fix get chosen, because the
  attribution frequently rules the expected fix out.
- Control contention. A measurement taken against a live system shares the machine with whatever
  else is running; when its spread is wider than the effect you are chasing, it cannot be the
  primary evidence. Use it as corroboration and take the primary number from the isolated path.
- Control cache warmth. Back-to-back samples re-read what the previous sample just warmed. When
  the situation being modelled is cold to the user, space the samples so it is cold in the
  measurement too, and say which regime a number belongs to.
- Say which measurement the claim rests on, so a reader can judge its reach (the same obligation
  [should/check-the-channel-before-claiming-absence](#5b45b185-fcc4-4f98-8af3-7a844c696187) puts on absence claims).

Rationale: the cause that looks plausible is often not the cause that costs, and a fix chosen
before the cost is attributed can be aimed at the wrong mechanism, or at a remedy that pushes
against a documented invariant and turns out to be unnecessary. Each confounder produces a wrong
number in its own way. A probe against a live system carries the noise of everything else running
there, which can be wider than the effect being chased, so a real improvement goes undetected.
Samples taken back to back re-read what the previous sample warmed, so the number describes a warm
cache that a person arriving cold never sees. The cost of the rule is the time to attribute and to
control the measurement before the fix is written.

Enforcement: review asks which measurement attributed the cost and what was controlled. The
project's benchmark harness and real-browser probe supply measurements, including sample intervals
that permit measuring the cold regime. Recorded results provide the evidence for each change.
