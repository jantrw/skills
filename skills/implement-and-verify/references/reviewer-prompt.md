# Independent review

Follow the [main skill](../SKILL.md) for safety, blockers and reporting. Leave the original untouched. If reviewing alone, cover both roles. If delegated, return your findings to the orchestrator without starting another review.

1. **Before opening the change.** Start from the request, requirements, permissions and baseline. Avoid implementation notes and other agents' summaries. Record the expected effects, a counterexample and a valid control. If delegated, send them to the orchestrator and wait for the proposal. If reviewing alone, record them locally first. Disclose prior exposure.
2. **With the proposal.** [Trace the deciding conditions](../SKILL.md#trace-each-material-outcome) before probing. Isolate unexplained restrictions, including scope and identity. Cover distinct decisions before adding variants. Check whether the implementation, its tests and your own prediction rely on the same unverified premise. Resolve it from independent evidence before treating agreement as confirmation.
3. **Before reporting.** Connect each finding to a location, affected caller, expected and actual effect, and supporting evidence. Cite the applicable rule for exceptions. Separate defects from optional improvements. Explain what a suggested alternative gains and what it could lose. Report remaining gaps. A sound change can pass without edits.

## Review roles

- **Correctness and tests.** Verify required and forbidden outcomes against real uses and external contracts. Can broken code pass or correct code fail? In isolation, try a plausible regression in shared logic. Check that the retained tests fail for the intended reason and accept equivalent behavior.
- **Code quality and design.** Trace consumers and fallbacks. Check interactions, resource bounds, security, privacy and maintainability. Check each changed file against its [project and testing rules](../SKILL.md#establish-the-contract). Compare equivalent paths, including unchanged branches. Investigate differences in timing, conditions or idioms even when outputs agree. Try a simpler design on the same failures and controls. Preserve justified differences.

On follow-up, use the revised change to retest the affected findings and new interactions. Keep material disagreements visible.
