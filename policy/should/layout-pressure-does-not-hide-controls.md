# Solve layout pressure by reflow, not by hiding controls {#c575cbf5-cc31-4bee-806a-528914b11224}

Level: SHOULD
Scope: any interactive interface where controls or content compete for visible space, including
interfaces that must also work in a narrow viewport.

The interface SHOULD resolve layout pressure with reflow, ordinary scrolling, and bounded content
before it hides or collapses controls. A control may be hidden or collapsed only when a reason
other than saving space makes that state appropriate, and that reason is recorded with the design.
Lack of room by itself is not such a reason.

Interfaces that block the primary UI before first use instead follow
[should/immediate-usability-no-startup-gates](#888a5816-1a61-443e-820a-58dbc5aa60b9). Content that the
user explicitly filters is outside this rule because the user's chosen filter, rather than layout
pressure, determines its visibility.

Rationale: reflow and scrolling can make a page longer and require more viewport testing. That cost
keeps available controls discoverable and testable; collapsing them to repair an undersized layout
only moves the layout defect behind another interaction.

Enforcement: responsive verification and review; reviewers require the recorded non-space reason
for each control hidden or collapsed by the design.
