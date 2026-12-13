# Keep code details in code {#9e9ced23-cd12-470d-99fe-48abfddbced1}

Level: MUST

This policy applies to writing and reviewing design documents. Document placement is governed by
[must/docs-design-plan-split](#cc26dcfb-b6ea-420c-9a37-e63f3006f4fb).

Design documents MUST explain the design without duplicating implementation details from code.
Listing individual color codes not specified by functional requirements violates this rule.
Including function names in design documents also violates this rule.

This policy exists because repeating code details creates descriptions that can drift apart.
Keeping those details in code applies the Don't Repeat Yourself (DRY) principle.
Readers needing implementation details must consult the code.

This policy is enforced by document review against the code and functional requirements.
Mechanical checks verify format and references; review checks duplication and function names.
