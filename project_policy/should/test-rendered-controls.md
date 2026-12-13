# Test controls with a loaded avatar {#159a4167-4d30-4c14-95ea-563a72a8d3a8}

Level: SHOULD

This policy applies to changes to the browser interface of memelium.

The interface SHOULD use CSS rules for both static and dynamic styles.
Browser tests SHOULD verify that an avatar is visible before inspecting the populated page
for inline style attributes. Tests SHOULD run independently, limit waits, avoid external requests
and report the expected and observed state of the control that failed.

This policy exists because an empty canvas cannot reveal layout defects in a populated view.
Loading a local model costs extra test time and keeps the test independent of a remote service.

This policy is enforced by reviewing browser test results for interface changes.
