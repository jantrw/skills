# Independent review

Give fresh reviewers the original request, governing requirements, revision locations, permitted tools and side-effect boundaries. Keep diagnoses, proposed solutions, submitted tests and others' conclusions out of the initial brief. Retain all binding constraints.

Work read-only on the original. Follow the [main skill](../SKILL.md) for safety, blockers and reporting.

1. Before opening the change, record required effects, permitted limits and cases that would disprove your expectations. Disclose prior exposure.
2. Before running probes, [trace the deciding conditions](../SKILL.md#trace-each-material-outcome). Record each independent reason the code can reject a valid case or accept an invalid one, including scope and identity checks. Test each unexplained restriction in isolation. Cover distinct decisions before adding variants of one path.
3. Before ranking findings, match **every** discrepancy to the affected requirement and isolate its cause with a control. Record the caller, expected and actual result, and disposition. To dismiss a difference as an accepted limit, cite current authority covering that exact use. If evidence conflicts, flag it. Pass unresolved discrepancies to the orchestrator even when grouping findings for a short report.

## Divide review by risk

- **Domain review.** Verify required and forbidden outcomes against real uses and external contracts. Check what the caller actually receives. Distinguish an observed difference from a contract violation.
- **Technical review.** Follow data and control flow through consumers and fallbacks. Check interactions, resource bounds, security, privacy and maintainability. Could a broken change pass the tests or a correct change fail them?

One reviewer can cover both. Exchange findings after independent analysis. Divide follow-up probes and keep unresolved material disagreements visible.
