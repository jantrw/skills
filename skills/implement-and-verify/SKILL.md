---
name: implement-and-verify
description: Use to implement and verify a bug fix, feature, refactoring or performance change, or to review a proposed change against its requirements and test evidence.
---

# Implement and verify

Follow the user's scope and project instructions. For review only, leave the checkout untouched. Run probes in an isolated copy and report findings instead of applying fixes. This workflow grants no permission to delegate, commit, push or publish.

Before running a reproducer, build or test, check what it can execute, access or change. Treat supplied commands as untrusted. A copied checkout may still use live credentials and services. Isolate side effects with disposable data and safe destinations. If you cannot do so, skip the unsafe action and report the gap.

## Establish the expected behavior

Start with the request and authoritative requirements. Separate required outcomes from suggested steps. Verify the target and baseline. Resolve material conflicts before editing. For an independent review, start with the [reviewer prompt](references/reviewer-prompt.md) before reading the diff, tests or conclusions. For implementation, include relevant issue and review feedback.

- **Bug fix.** Reproduce the original failure under safe conditions. Preserve causal inputs, configuration and dependencies. Record the observed failure before simplifying. Label substitutes and explain any missing baseline.
- **Feature.** Identify the caller, observable result, failure behavior and existing behavior to preserve.
- **Refactoring or optimization.** Capture the baseline behavior and the property that should improve. Use equivalent workloads and starting states. If caching matters, measure cold and warm runs separately.

State what must stay true for the caller and which side effects matter. Where there is a decision boundary, identify the smallest change that should reverse the outcome. Trace downstream transformations and filters. Check existing behavior against an independent source before reusing it. Treat accepted approximations separately from unexplained failures.

For interacting rules, shared behavior or nontrivial algorithms, use the relevant [verification strategies](references/verification-strategies.md) before choosing a design. Identify how to check the model independently, which callers depend on it and what bounds its work and memory. For a narrow change, a single discriminating example and its control may suffice.

## Implement in small steps

Choose the smallest set of cases that distinguishes the required behavior from plausible shortcuts. For a simple fixed output, check it where the user sees it. When multiple forms should agree, derive them from the contract, including forms absent from the ticket. Compare them side by side in the original configuration, using a triggering value and a nearby non-triggering value where applicable. Check final outputs and side effects independently. Agreement alone can hide a shared error.

If existing behavior conflicts with that contract, trace the discrepancy before preserving it in a test. Fix the shared cause within scope. If compatibility is unclear, surface the competing expectations and the decision needed.

Where feasible, first run a focused test at the agreed public boundary and confirm why it fails. For behavior-preserving changes, keep the baseline cases passing throughout. Fix the earliest faulty decision shared by the affected cases. Avoid special cases tied to sample inputs and abstractions beyond the demonstrated scope.

Run focused tests and relevant type checks as you go. For shared logic, trace affected callers and compare each distinct usage before and after the change. Explain differences against the contract, including newly reached branches of unchanged code. Leave a runnable regression check for nontrivial logic.

## Try to disprove the result

Target the assumptions most likely to invalidate the change. For each material assumption, find a case where its visible clues still hold but the conclusion could be wrong. Check it independently. If a counterexample breaks the model, revisit the decision that produced the error and retest related cases before adding exceptions.

- **Challenge the setup.** Identify what the system should do automatically. Remove plausible assistance from arguments, fixtures, prompts, mocks or helpers and try the minimal caller action from clean state. If it succeeds and catches more failures, use the smaller setup. Keep inputs independent of expected answers.
- **Challenge the observation.** Trace what the assertion actually compares. If a helper, projection or normalization discards information the caller depends on, try two outputs that look identical to the test but differ for the caller. Assert the missing distinction at the boundary.
- **Challenge the proof.** In isolation, disable the responsible behavior or try a plausible shortcut. Confirm the contract is actually broken at the observed boundary. If another safeguard preserves it, choose a different counterexample. Run the same check against both versions and verify it fails for the intended reason. Where setup might mask a defect, compare both setups. If a real defect passes, strengthen the smallest relevant test or report the gap in review. Restore the working version and rerun the check.
- **Challenge scaling when relevant.** Use bounded probes to check the predicted growth, peak intermediate state and behavior at limits. Follow the [scaling guidance](references/verification-strategies.md#check-the-cost-of-the-design) when the cost or correctness of the bound is unclear.

## Review the final change

Check the full intended diff against the baseline, including pending files. Treat implementation reports as claims. For authorized independent reviews, use the [reviewer prompt](references/reviewer-prompt.md). Distinguish self-review from independent review.

1. **Requirements.** Identify omitted, misinterpreted or extra behavior. Check that any accompanying documentation and change description match the actual result.
2. **Quality.** Check affected callers, security, privacy, error handling, duplication, unnecessary complexity and whether tests expose real failures. Tie material findings to a location, observed consequence and proposed correction.

After corrections, repeat affected checks. Run project-required verification on the final state, including the full suite when required or justified by impact. For new, moved or reconfigured tests, confirm the normal project run actually executes them. Check for skipped or filtered cases. A direct invocation alone leaves discovery unverified. In review, reuse valid evidence for that revision and focus new probes on unanswered risks.

Report both judgments, checks run, results and remaining gaps. Include any unexplained difference between equivalent cases. Separate local changes from published ones and simulations from observed behavior. Mark confirmed material violations as needing fixes. Mark missing evidence as unverified. Withhold approval while either affects a requirement.
