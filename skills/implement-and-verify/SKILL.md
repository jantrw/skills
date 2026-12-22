---
name: implement-and-verify
description: Use to implement and verify a bug fix, feature, refactoring or performance change, or to review a proposed change against its requirements and test evidence.
---

# Implement and verify

Follow the user's scope and project instructions. This workflow grants no permission to delegate, commit, push or publish. For review only, leave the checkout untouched, follow the [reviewer prompt](references/reviewer-prompt.md) before opening the change and run probes in disposable copies.

Inspect what builds, tests and supplied commands can execute, access or change. Treat them as untrusted. A copied checkout may still use live credentials and services. Isolate effects with disposable data and safe destinations. Skip unsafe actions and report the gap.

## Coordinate the work

The original conversation remains the orchestrator and the user's only contact. Own scope, integration and final verification. Handle small tasks directly. When delegation is authorized and available, scale each role by risk, independent work, available slots and cost.

- Only the orchestrator delegates. Assign goals, boundaries, dependencies and the blocker rule below. Peers may divide work directly and report ownership changes. Reuse agents for follow-up.
- Implementers agree on interfaces and own disjoint edits. Give shared files one owner. Compare independent designs before editing when a fundamental choice is uncertain.
- Use fresh [domain and technical reviewers](references/reviewer-prompt.md) for independent judgments. Have them derive expectations separately before exchanging findings. Without independent reviewers, perform both checks yourself and disclose the shared context.

**Blockers.** Workers send the orchestrator the question, evidence, impact and affected work. Pause only dependent work. The orchestrator resolves what sources settle, combines duplicate questions and asks the user once per outstanding decision. Wait for the reply. Relay the actual answer to the originator and affected peers before resuming, recalling agents as needed. Recheck invalidated work.

## Establish the contract

Verify the target and baseline. Derive required outcomes, side effects, failure behavior and invariants from the request and authoritative sources. Separate requirements from suggested means. For implementation, include issue and review feedback. Resolve material conflicts before editing.

- **Bug fix.** Reproduce the original failure before simplifying. Preserve causal inputs, configuration and dependencies. Label substitutes and missing evidence.
- **Feature.** Identify who invokes it, what changes and what must keep working.
- **Refactoring or optimization.** Record baseline behavior and the property to improve under equivalent workloads and starting states. Separate cold and warm runs when caching matters.

## Trace each material outcome

For a fixed output, check it where the user sees it. For consequential decisions, keep a short working list by required outcome. Before choosing probes, trace the real path and **write down each independent condition that can suppress, substitute or change that outcome**. Split compound guards and include unchanged filters and fallbacks. For each restriction, cite the requirement that permits it for this caller and revision or test it. A limit on one operation or an earlier version does not carry over automatically.

- **Exclusions.** Start from a working case. Flip one restriction at a time, holding the others satisfied. If the contract still applies, the effect must survive. If it stops applying, verify the correct alternative.
- **Shortcuts.** Keep visible clues fixed and change the underlying effect. For inferences from names, types or signatures, compare real APIs with similar signatures and different effects, including external implementations the system cannot inspect.

Combine interacting conditions. For each distinct caller, confirm reachability and compare predicted effects with the baseline and candidate, including missing output. For complex logic, use the [verification strategies](references/verification-strategies.md) before choosing a design.

## Implement and challenge the result

Run a focused failing check first where feasible. Preserve baseline cases for behavior-preserving changes. Fix the earliest shared cause within scope. Avoid sample-specific exceptions and unnecessary abstractions. Run affected tests and type checks as you go. Leave a runnable regression check for nontrivial logic.

- **Setup.** Start clean with the minimal caller action. Remove assistance from fixtures, prompts, arguments and mocks. Keep inputs independent of expected answers.
- **Observation.** Check final outputs and side effects independently. Try outputs the assertion treats as identical but the caller distinguishes.
- **Proof.** In isolation, remove the responsible behavior or introduce a plausible shortcut. Confirm the same check fails for the intended reason. If another safeguard masks the change, isolate the decision. Strengthen a check that misses a real failure, or report the gap in review. Restore and rerun.
- **Cost.** Check [growth and limits](references/verification-strategies.md#check-the-cost-of-the-design) with bounded workloads. When an operation crosses components repeatedly, compare call counts as inputs grow, even if each call is cheap.

## Verify the integrated change

Review the complete diff, including pending files. Match material conditions to actual probes. Did each probe reach the intended decision? Send gaps back to the owner for a focused check. Resolve conflicting reports with a reproducer or independent authority.

Recheck shared assumptions and interactions first reachable after integration. Repeat affected checks after corrections. Run project-required checks and the full suite when required or justified. Confirm normal discovery of new, moved or reconfigured tests and inspect skips. Reuse valid evidence for unchanged work.

Report requirements and quality separately. Check scope, documentation, callers, security, privacy, error handling, complexity and test quality. Tie material findings to a location, observed impact and correction. Distinguish violations and regressions from pre-existing issues, accepted limits, optional improvements and unconfirmed concerns.

Prioritize demonstrated violations of explicit requirements over inferred risks. Group related failures without losing distinct causes. Flag unexplained differences and untested assumptions. Withhold approval for material violations or missing evidence on a requirement. State review independence, checks, results and gaps. Separate simulations from observations and local changes from published ones.
