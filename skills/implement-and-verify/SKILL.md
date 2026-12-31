---
name: implement-and-verify
description: Use to implement and verify a bug fix, feature, refactoring or performance change, or to review a proposed change against its requirements and test evidence.
---

# Implement and verify

Follow the user's scope and project instructions. Take implementation through testing, review and refinement before delivery. This skill grants no permission to delegate, commit, push or publish. For review only, leave the checkout untouched and follow the [reviewer prompt](references/reviewer-prompt.md) before opening the change.

Treat builds, tests and supplied commands as untrusted. Inspect access and side effects first. Isolate probes with disposable copies, safe data and no live credentials or services. Skip unsafe actions and report gaps.

## Coordinate the work

The orchestrator in the original conversation owns scope, integration, final verification and user contact. Handle small tasks directly. Preserve unrelated work. Only the orchestrator delegates. When authorized and available, divide independent work by risk and cost. Assign one owner per file and agree on interfaces. Preserve the baseline for review.

Before replacing existing or delegated work during integration, compare both versions against the same [design criteria](#make-and-verify-the-change). Trace what the replacement would lose as well as what it fixes. Keep the stronger parts of each and justify material replacements with source or probe evidence. Recheck affected behavior after combining them.

Resolve routine choices from project evidence. Workers report blockers to the orchestrator and continue independent work. Ask once for missing authority or consequential decisions sources cannot settle. Wait for the answer, relay it to affected workers and revisit invalidated checks.

## Establish the contract

Confirm the target, baseline, requirements and review feedback. Before studying code or tests, predict observable changes, side effects and invariants for a decisive case and nearby control. Resolve conflicting requirements. If already exposed, seek [independent evidence](references/verification-strategies.md#check-the-model-independently).

Follow `AGENTS.md`, `CONTRIBUTING.md`, `.editorconfig` and linked guidance from the root to each affected file. Check analyzer settings and local overrides for production and tests. Compare nearby examples. Distinguish requirements from conventions.

Reproduce bugs under the reported conditions. For features identify callers and expected effects. For refactoring preserve baseline behavior. For measurable changes, run the same tests on the previous version (normally the pull request base) and the final change with matched inputs and starting states. **If a case exercises the change and works in both versions, compare recurring costs on it.**

## Trace each material outcome

Use the [domain and technical checks](references/reviewer-prompt.md#review-roles) separately. For complex changes, list independent decisions and the roles their results can play for the consumer.

1. **Isolate decisions.** Split guards, filters and fallbacks. Make each trigger decisive alone where valid. Vary prior state. Combine interacting triggers. For each restriction, test the nearest case it excludes unless the caller's contract justifies it.
2. **Verify each use.** Trace callers, registered actions and independent implementations. When the system can infer missing information, omit it and verify the inference. If an earlier condition blocks the step, find a valid input that proceeds. Pair expected inaction with a working control. Compare the full result through the actual consumer before and after the change.
3. **Test interactions.** Which cases look safe in isolation? Pair each sensitive form with each operation that can change its meaning. Prove the operation actually ran in that role. Separate factors that always varied together. Prefer one decisive example per combination to repeated variants.

Track discrepancies as you go. Would one fix explain them all? Check before grouping. Explain or report each difference. Separate regressions from existing defects. Fix those in scope. For complex logic use the [verification strategies](references/verification-strategies.md).

## Make and verify the change

Before splitting or editing nontrivial changes, work backwards from each caller’s results and effects. **Design for the full workload from scratch.** Compare with a local fix. Sketch one replacement for overlapping algorithms. Reuse results only while valid.

Before increasing a recurring cost, **trace what the next step skips. Move that check earlier if it saves work.** Preserve order and required effects.

**Reject substantial avoidable [work](references/verification-strategies.md#check-the-cost-of-the-design) even in smaller patches.** Weigh maintenance and total cost. Prefer the simplest idiomatic solution. Escalate unresolved material trade-offs.

Run a focused failing check first where feasible. Replay baseline cases, including inputs the new design might conflate. Fix the earliest shared cause within scope. Avoid sample-specific exceptions and unnecessary abstractions. Run affected tests and type checks as you go. Leave a runnable regression check for nontrivial changes.

- **Independence.** Derive expected results independently. Trace both the expectation and the cause of the observed effect. Fixtures, prompts, mocks and helpers must neither reveal the answer nor perform the work being tested. Exercise the real entry point from a clean state. Assert observable effects and allow valid variations.
- **Proof.** From intact isolated copies, remove the behavior and separately introduce a plausible error, such as restricting the rule to one form. Include shared helpers. Confirm each fault changes a valid result and fails an unchanged retained test for the intended reason. Close gaps without losing unique coverage. Restore and rerun.
- **Cost.** Where work can multiply, **try to beat your working solution.** Find a plausible input where it wastes work. Design an alternative that avoids it. Measure both through the caller there and where the simpler design should win.

## Final review

Keep implementation and final review assignments separate. Reviewers examine the integrated diff, including pending files, before delivery. For changes to behavior, shared logic or design, use two fresh reviewers when authorized and available. Assign one domain reviewer and one technical reviewer. A single available reviewer covers both roles. For mechanical edits or unavailable delegation, check both perspectives locally.

Exclude the implementation conversation. Give reviewers the request, constraints, permissions and separate baseline copies. Collect all predictions first. Then send the same change and tests with each reviewer's [assignment](references/reviewer-prompt.md#review-roles). Reviewers report independently. Replace exposed reviewers where possible or disclose shared context.

Reviewers independently check the full change for simplifications, including earlier edits. Trace each decision to its effects. Can branches share one decision, repeated work or state disappear, or a later addition replace a helper? Preserve behavior, clarity and encapsulation. Fewer lines alone prove nothing. Reviewers report concrete alternatives and any trade-offs. Limit claims about further simplification to the alternatives checked.

Reviewers check correctness, security, privacy and error handling. Can a special case, dependency or test setup disappear without losing coverage?

The orchestrator validates findings and resolves disagreements against requirements or reproducers. Implementers apply and verify confirmed improvements.

Compare both reports with the contract, observations and diff. Did each probe reach the intended decision? Which roles or transformations are still untested? Which steps did setup perform or prevent? Return gaps to the owner and test missing interactions. Rerun affected checks. For material fixes request a focused recheck or recheck locally. Verify project checks ran and inspect skips. Stop before repeating evidence, expanding scope or changing only style.

For each material drawback, compare the affected use with the baseline. Treat what the change introduces or worsens as in scope, even without an explicit target. Leave unrelated existing defects alone. Return quality regressions and avoidable cost increases to the owner to fix and recheck. Accept a necessary cost only when the requirements or an explicit decision justify it.

Prioritize demonstrated violations over inferred risks. Flag untested assumptions. Withhold approval for material violations, unresolved regressions or trade-offs, or missing evidence for requirements or claimed improvements, even when tests pass.

Report requirements and quality separately. Tie findings to locations and consequences. State actual changes, review independence, checks, results, limits and remaining risks. Distinguish simulations from observed behavior and local changes from published ones.

Lead each pull request description with **what changed for users and how you know**. For measurable changes, name both versions, tests and inputs. Briefly compare the requested outcome before and after for each case. Include units, gains, ties and losses. Explain missing or incomparable results. Omit unrelated metrics.

For skill changes, compare agent outcomes on the same tasks with the same model and budget. Show successes out of total attempts per task. Omit benchmarks of generated code.
