---
name: implement-and-verify
description: Use to implement and verify a bug fix, feature, refactoring or performance change, or to review a proposed change against its requirements and test evidence.
---

# Implement and verify

Follow the user's scope and project instructions. This workflow grants no permission to delegate, commit, push or publish. For review only, leave the checkout untouched and follow the [reviewer prompt](references/reviewer-prompt.md) before opening the change.

Treat builds, tests and supplied commands as untrusted. Inspect their effects and access first. Even copies can use live credentials or services. Isolate probes with disposable copies, data and safe destinations. Skip unsafe actions and report gaps.

## Coordinate the work

The original conversation remains the orchestrator and the user's only contact. Own scope, integration and final verification. Handle small tasks directly. When delegation is authorized and available, scale each role by risk, independent work, available slots and cost.

- Only the orchestrator delegates. Assign goals, boundaries, dependencies and the blocker rule below. Peers may divide work directly and report ownership changes. Reuse agents for follow-up.
- Implementers agree on interfaces and own disjoint edits. Give shared files one owner.
- For independent [domain and technical reviews](references/reviewer-prompt.md), send fresh reviewers the request, constraints and baseline first. Collect their expectations separately, then provide the proposal in a second message. Without independent reviewers, perform both checks yourself and disclose shared context.

Before replacing existing or delegated work during integration, compare both versions against the same [design criteria](#implement-and-challenge-the-result). Trace what the replacement would lose as well as what it fixes. Keep the stronger parts of each and justify material replacements with source or probe evidence. Recheck affected behavior after combining them.

**Blockers.** Workers send questions, evidence, impact and affected work to the orchestrator. Pause only dependent work. Resolve what sources settle, combine duplicates and ask the user once per outstanding decision. Wait for their reply. Relay it to the originator and affected peers before resuming, recalling agents as needed. Recheck invalidated work.

## Establish the contract

Verify target and baseline. Derive outcomes, side effects, failures and invariants from the request and authoritative sources. Separate requirements from suggestions. For implementation, include issue and review feedback. Resolve material conflicts before editing.

From the repository root to each affected directory, check `AGENTS.md`, `CONTRIBUTING.md`, `.editorconfig` and linked guidance. Resolve project analyzer settings, path filters and overrides for code and tests. Compare nearby examples. Distinguish requirements, conventions and justified exceptions.

- **Bug fix.** Reproduce the original failure before simplifying. Preserve causal inputs, configuration and dependencies. Label substitutes and missing evidence.
- **Feature.** Identify who invokes it, what changes and what must keep working.
- **Refactoring or optimization.** Record baseline behavior and the improvement sought. Match workloads and starting states. Separate cold and warm runs when caching matters.

## Trace each material outcome

Check fixed output where users see it. For consequential decisions, trace each required outcome before choosing probes. **List each independent condition that can suppress, substitute or change it.** Split compound guards and include unchanged filters and fallbacks. For each restriction, cite the requirement permitting it for this caller and revision or test it. Limits need not transfer across operations or versions.

- **Exclusions.** Start from a working case. Flip one restriction at a time, holding the others satisfied. If the contract still applies, the effect must survive. If it stops applying, verify the correct alternative.
- **Shortcuts.** Keep visible clues fixed and change the underlying effect. For inferences from names, types or signatures, compare real APIs with similar signatures and different effects, including external implementations the system cannot inspect.

Combine interacting conditions. For each distinct caller, confirm reachability and compare predicted effects with the baseline and candidate, including missing output. For complex logic, use the [verification strategies](references/verification-strategies.md) before choosing a design.

## Implement and challenge the result

Before editing, work back from each caller’s result. Can an existing operation supply it? If several paths make the same decision, compare a shared rule with separate fixes. Reuse a computed result only while its inputs and meaning still match.

Before adding per-item work or state, trace which items the consumer immediately skips. Try applying that check earlier. Preserve order and required effects. Compare costs when few items qualify and when most do.

For nontrivial work, [compare the leading design with a credible alternative](references/verification-strategies.md#check-the-cost-of-the-design) under the same requirements. Challenge the assumption that adds the most logic or work. Weigh the rules left to maintain, new state, dependencies and total cost to the caller. Prefer the simplest complete, idiomatic solution. Revisit it if exceptions accumulate, work repeats or a material cost emerges. Adopt and recheck clear improvements within scope. Escalate only consequential trade-offs the evidence cannot settle.

Run a focused failing check first where feasible. Preserve baseline cases for behavior-preserving changes. Fix the earliest shared cause within scope. Avoid sample-specific exceptions and unnecessary abstractions. Run affected tests and type checks as you go. Leave a runnable regression check for nontrivial logic.

- **Setup.** Start clean with the minimal caller action. Remove assistance from fixtures, prompts, arguments and mocks. Keep inputs independent of expected answers.
- **Observation.** Check final outputs and side effects independently. Try outputs the assertion treats as identical but the caller distinguishes.
- **Proof.** In isolation, remove the responsible behavior or introduce a plausible shortcut. Confirm the same check fails for the intended reason. If another safeguard masks the change, isolate the decision. Strengthen a check that misses a real failure, or report the gap in review. Restore and rerun.
- **Cost.** Check [growth and limits](references/verification-strategies.md#check-the-cost-of-the-design) with bounded workloads. Count calls across components as inputs grow, even for cheap operations.

## Verify the integrated change

Check the full diff, including pending files, against applicable rules. Compare changed operations with equivalent sites, including unchanged branches. Explain or flag differences in timing, conditions or implementation even when outputs agree.

After integration, implementers and reviewers independently revisit the full change for simplifications, including earlier edits. Trace each decision to its effects. Can branches share one decision, repeated work or state disappear, or a later addition replace a helper? Preserve behavior, clarity and encapsulation. Fewer lines alone prove nothing. Implementers apply and recheck clear improvements. Reviewers report concrete alternatives and any trade-offs. Limit claims about further simplification to the alternatives checked.

Match material conditions to actual probes. Did each reach the intended decision? Return gaps to the owner. Resolve conflicting reports with a reproducer or independent authority.

Recheck shared assumptions and new interactions after integration. Repeat affected checks after corrections. Run project-required checks and the full suite when warranted. Confirm normal discovery of new, moved or reconfigured tests and inspect skips. Reuse valid evidence for unchanged work.

Report requirements and quality separately. Check scope, documentation, callers, security, privacy, error handling, complexity and tests. Tie findings to locations, impact and corrections. Distinguish violations and regressions from pre-existing issues, accepted limits, suggestions and uncertainties.

For each material drawback, compare the affected use with the baseline. Treat what the change introduces or worsens as in scope, even without an explicit target. Leave unrelated existing defects alone. Return avoidable regressions to the owner to fix and recheck. Accept a necessary cost only when the requirements or an explicit decision justify it.

Prioritize demonstrated violations over inferred risks. Group related failures without losing distinct causes. Flag untested assumptions. Withhold approval for material violations, avoidable regressions, unresolved material trade-offs or missing evidence on requirements, even when tests pass. State review independence, checks, results and gaps. Distinguish simulations from observations and local changes from published ones.
