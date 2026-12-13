# Background rendering preserves user-owned interaction state {#4b76076d-c425-499f-b4ed-8cff79250ebd}

Level: MUST

This policy applies to software that refreshes a visible browser interface without a user action
requesting that its current interaction state be reset. Navigation and explicit clearing follow
the interface's documented user-action contract instead.

Automatic rendering MUST preserve text selection, focus, unfinished input and composition
while their underlying content remains. Selection MUST end only when the user changes it or
the selected content disappears. Updates MUST preserve the identity of retained content and
continue to display new data while a selection is active. Repeated identical text in different
entities MUST remain distinct.

This policy exists because rendering can replace browser-owned objects even when their visible
text has not changed. Saving server data alone does not preserve the user's ongoing interaction.
Stable identities and incremental updates cost implementation and browser-test work, but prevent
users from losing reading and copying state on every refresh.

This policy is enforced by browser regression tests and review. Tests exercise the production
update path while a selection and an unfinished input exist, including unchanged refresh,
unrelated changes, appends, representation changes, explicit clearing and actual removal. The
project's required integration check runs these tests. Review verifies that entity keys remain
stable and that a failed or unavailable browser test cannot be reported as a pass.
