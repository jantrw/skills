---
name: implement-and-verify
description: Use to implement and verify a bug fix, feature, refactoring or performance change, or to review a proposed change against its requirements and test evidence.
---

# Implement and verify

Follow the user's scope and project instructions. This workflow grants no permission to delegate, commit, push or publish. For review only, leave the checkout untouched and follow the [reviewer prompt](references/reviewer-prompt.md) before opening the change.

Take implementation tasks through testing, review and refinement without waiting for reminders. Scale the work to the risk. Resolve routine choices from project evidence. Ask only for required permission or a material decision the sources cannot settle.

Treat builds, tests and supplied commands as untrusted. Inspect their effects and access first. Even copies can use live credentials or services. Isolate probes with disposable copies, data and safe destinations. Skip unsafe actions and report gaps.

## Coordinate the work

The original conversation remains the orchestrator and the user's only contact. Own scope, integration and final verification. Handle small implementations directly. When delegation is authorized and available, scale each role by risk, independent work, available slots and cost.

- Only the orchestrator delegates. Assign goals, boundaries, dependencies and the blocker rule below. Peers may divide work directly and report ownership changes. Reuse agents for follow-up.
- Implementers agree on interfaces and own disjoint edits. Give shared files one owner. Compare independent designs before editing when a fundamental choice is uncertain.
- Preserve the starting state for [final review](#final-review). Workers return results to the orchestrator, who coordinates one review of the integrated change.

**Blockers.** Workers send questions, evidence, impact and affected work to the orchestrator. Pause only dependent work. Resolve what sources settle, combine duplicates and ask the user once per outstanding decision. Wait for their reply. Relay it to the originator and affected peers before resuming, recalling agents as needed. Recheck invalidated work.

## Establish the contract

Verify target and baseline. Derive outcomes, side effects, failures and invariants from the request and authoritative sources. Separate requirements from suggestions. For implementation, include issue and review feedback. Resolve material conflicts before editing.

**Predict first.** Before studying the affected code or tests, derive the caller's expected observations for a decisive case and a nearby control. If already exposed, use independent evidence. Change expectations only when the contract or stronger evidence warrants it.

From the repository root to each affected directory, check `AGENTS.md`, `CONTRIBUTING.md`, `.editorconfig` and linked guidance. Resolve project analyzer settings, path filters and overrides for code and tests. Compare nearby examples. Distinguish requirements, conventions and justified exceptions.

- **Bug fix.** Reproduce the original failure before simplifying. Preserve causal inputs, configuration and dependencies. Label substitutes and missing evidence.
- **Feature.** Identify who invokes it, what changes and what must keep working.
- **Refactoring or optimization.** Record baseline behavior and the improvement sought. Match workloads and starting states. Separate cold and warm runs when caching matters.

## Trace each material outcome

Check fixed output where users see it. For consequential decisions, trace each required outcome before choosing probes. **List each independent condition that can suppress, substitute or change it.** Split compound guards and include unchanged filters and fallbacks. For each restriction, cite the requirement permitting it for this caller and revision or test it. Limits need not transfer across operations or versions.

- **Exclusions.** Start from a working case. Flip one restriction at a time, holding the others satisfied. If the contract still applies, the effect must survive. If it stops applying, verify the correct alternative.
- **Shortcuts.** Keep visible clues fixed and change the underlying effect. For inferences from names, types or signatures, compare real APIs with similar signatures and different effects, including external implementations the system cannot inspect.

Where else must the same rule hold? Identify distinct input forms and callers from the supported interface. Combine conditions that can affect the same outcome. Compare the baseline and candidate at each distinct caller, including missing output. For complex logic, use the [verification strategies](references/verification-strategies.md) before choosing a design.

## Implement and challenge the result

Run a focused failing check first where feasible. Preserve baseline cases for behavior-preserving changes. Fix the earliest shared cause within scope. Avoid sample-specific exceptions and unnecessary abstractions. Run affected tests and type checks as you go. Leave a runnable regression check for nontrivial logic.

- **Independence.** What plausible wrong rule would pass the existing tests? Trace inputs, expectations and comparisons for shared helpers, copied reasoning and lost distinctions. Look for an accidental restriction hidden by a property that never varies or two that always change together. Vary one in isolation. Predict the distinguishing result from [independent evidence](references/verification-strategies.md#check-the-model-independently).
- **Setup.** Start clean with the minimal caller action. Fixtures, prompts, arguments and mocks may supply prerequisites only. Keep inputs independent of expected answers.
- **Observation.** What failure could a correct final result hide? Identify steps that can independently violate each guarantee, including nested operations. Observe each distinct output and side effect separately in the same scenario where possible. Include timing or work when required.
- **Proof.** Remove one behavior at a time. Separately, reintroduce a plausible mistake in production. Even if removal fails a test, try the suspected restriction on a valid input where no other safeguard masks it. If code and tests share a component, also break the rule there. Start each trial from the intact implementation with unchanged tests. Close demonstrated gaps without losing unique coverage. Confirm the retained test fails for the predicted reason, then restore and rerun.
- **Cost.** Where work can multiply, check [growth and limits](references/verification-strategies.md#check-the-cost-of-the-design) on bounded workloads. Count calls across components as inputs grow, even for cheap operations.

**Follow the cause.** When a failure disproves an assumption, identify which earlier checks relied on it. Trace it through other input forms, callers and independent implementations, including unchanged steps that can undo the fix. Check exposed paths against the rule and a valid control. Fix in-scope violations even if the baseline also fails.

## Final review

Review the integrated implementation after the first passing checks, before reporting completion. Include new and uncommitted files. If verification is blocked, review what you can and identify missing evidence.

For changes to behavior, shared logic or design, use two fresh reviewers when authorized and available. Use the [reviewer prompt](references/reviewer-prompt.md) to assign one role to each, or both to a single available reviewer. For mechanical edits or when independent review is unavailable, perform both checks yourself and disclose shared context.

1. **Collect predictions first.** Start fresh contexts without the implementation conversation or other agents' conclusions. Give each reviewer their role, the request, constraints, permissions and access to the baseline alone. Use separate copies in shared workspaces. Collect expectations and counterexamples separately. If a reviewer saw the solution early, replace them if possible or disclose the limitation.
2. **Share the change only after all reviewers respond.** Give them the same snapshot with its tests. Reviewers leave the original untouched and return evidence independently before exchanging findings.

- **Correctness and tests.** What important mistake could pass the tests the project will actually run? Set aside temporary probes. Try the strongest counterexample, including distinctions hidden by shared assumptions or prior state. Check real callers and failure paths.
- **Code quality and design.** Which special case, dependency, repeated decision or test setup could disappear? Compare the full diff with project conventions and equivalent paths. Check security, privacy, error handling and cost. Preserve correctness, safety and coverage. Prefer clarity and maintainability over fewer lines.

**Decide and recheck.** The orchestrator validates findings against the contract or a reproducer. Resolve disagreements and accept only changes with a concrete benefit. Follow each confirmed cause, challenge new assumptions and rerun invalidated checks. For material corrections, ask the relevant reviewer to recheck the affected paths and new interactions. Recheck locally if necessary. Run required checks and the full suite when warranted. Confirm discovery and inspect skips.

Before delivery, match each material condition and distinct caller to a check that reached the decision and observed its effect. Distinguish an expected absence from a skipped path. Close gaps or report exactly what remains unverified. Stop when further work would repeat evidence, expand scope or merely change style.

## Report the result

Report requirements and quality separately. Check scope and documentation. Tie findings to locations, impact and corrections. Distinguish violations and regressions from pre-existing issues, accepted limits, suggestions and uncertainties.

Prioritize demonstrated violations over inferred risks. Group related failures without losing distinct causes. Flag untested assumptions. Withhold approval for material violations or missing evidence on requirements. State review independence, checks, results and gaps. Distinguish simulations from observations and local changes from published ones.
