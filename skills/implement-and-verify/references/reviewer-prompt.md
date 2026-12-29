# Independent review

Follow the [main skill](../SKILL.md) for safety, blockers and reporting. Leave the original untouched.

1. **Before opening the change.** Start with the original request, baseline, requirements and permissions. Exclude diagnoses, solutions and submitted tests. For risky work, use a separate baseline checkout where possible. Record required effects, accepted limits and counterexamples. For nontrivial work, sketch your own simplest viable approach. Send your expectations to the orchestrator before receiving the proposal. If separate messages are unavailable, record them locally first. Disclose prior exposure.
2. **With the proposal.** [Trace the deciding conditions](../SKILL.md#trace-each-material-outcome) before probing. Isolate unexplained restrictions, including scope and identity. Cover distinct decisions before adding variants. Compare the proposal with your approach using the same [design criteria](../SKILL.md#implement-and-challenge-the-result). Independently [check the integrated result for simplifications](../SKILL.md#verify-the-integrated-change), including opportunities created across edits. Substantiate any clearly better in-scope option.
3. **Before ranking.** Match every discrepancy to its caller, requirement, expected and actual effect. Isolate causes with controls. Cite current authority for claimed exceptions. Establish what the change introduces or worsens and apply the [approval criteria](../SKILL.md#verify-the-integrated-change). Flag conflicts and return avoidable regressions and unresolved discrepancies to the orchestrator before approval.

## Divide review by risk

- **Domain review.** Verify required and forbidden outcomes against real uses and external contracts. Check what callers receive. Distinguish differences from violations.
- **Technical review.** Trace consumers and fallbacks. Check interactions, resource bounds, security, privacy and maintainability. Can broken code pass or correct code fail? Check each changed file against its [project and testing rules](../SKILL.md#establish-the-contract). Compare equivalent operations for inconsistent conditions or idioms. Check for justified differences before suggesting alignment.

One reviewer can cover both. Exchange findings only after independent analysis. Divide follow-up probes and keep material disagreements visible.
