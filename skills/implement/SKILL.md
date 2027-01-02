---
name: implement
description: Use to implement a fix, feature, refactoring or performance change, write regression tests and carry the integrated change through verification and review.
---

# Implement

Own the change through delivery. Use the matching `review` skill from this toolkit for final review. For a review-only request, use `review` directly. Neither skill grants permission to delegate, commit, publish or change scope.

## Establish the contract

Identify the requested target and baseline. Preserve unrelated edits. Read the applicable project instructions, contribution rules and nearby examples, including local overrides for code and tests. Resolve routine choices from that evidence. Ask only for missing authority or consequential decisions the evidence cannot settle.

Before studying the proposed solution or its tests, predict a visible difference and a nearby case that must stay correct. Use the request, an authoritative rule or an independent observation. Trace a real caller to what it consumes, including side effects. Reproduce the reported failure under the original conditions. For a refactor, capture behavior to preserve.

## Before writing a test

**How could the test pass if the required behavior were missing?**

- Derive the expectation independently. For each exact value in an assertion, identify the requirement or consumer that depends on it. If two outputs are valid, assert their common guarantee. Preserve incidental details in production without freezing them in a regression test.
- Start at the public entry point. Keep the answer and operation out of prompts, fixtures, doubles and shared helpers. Make the trigger decisive and show it occurred. If a later operation could hide a missed or repeated effect, expose the difference at the consumer or observe the transition before it disappears.
- When several paths implement the same rule, run the same positive and negative case through each path that can fail independently. Change only the deciding property. Check each outcome against the rule, since two paths can agree on the wrong answer. Strengthen existing tests first. Load `test-audit` only when requested or required by applicable instructions.

## Make the smallest complete change

Handle small tasks directly. When authorized, split larger work by independent outcomes. Give implementers clear ownership, agreed interfaces and the test checks above. Route blockers through the lead, who asks once, relays decisions and integrates the work. Pause only dependent tasks.

Compare the whole approach with the simplest viable alternative. Could an existing operation, shared decision or single pass replace separate rules or algorithms? Trace what the next step discards before adding repeated work. Move checks earlier only when the necessary information is available and effects and order survive.

Run a focused failing check first where feasible. Fix the earliest shared cause in scope. Run affected tests, caller checks and type checks as you go. Retain a runnable regression check for nontrivial changes or explain the gap. Inspect commands before execution. Use disposable copies and safe data for experiments, without live services or credentials.

For each new or strengthened regression test, disable just the responsible behavior in isolation. The unchanged test must fail at the predicted assertion. A setup error proves nothing. Where paths differ, break the rule on one path at a time. Where the output allows variation, try a different valid result and verify the same test passes. Restore and rerun. Record any gap.

For material cost risks, compare complete, correct operations on matched inputs, including a case favoring the simpler design. Check growth and retained resources against the baseline. When combining or replacing solutions, preserve the relevant guarantees and effective test coverage from each. After restructuring, repeat the affected fault checks on the integrated result.

## Finish with review

Load `review` from the same toolkit version. For behavior, tests, design or a large change, use fresh reviewers when permitted and available. Add reviewers for distinct risks as complexity grows. Each must load `review` and form independent expectations from the request, constraints and baseline before receiving the same integrated change and tests. Keep the implementation conversation separate.

For small editorial edits or unavailable delegation, apply `review` yourself and disclose the limits. If the skill is missing, report the unmet dependency. Never claim an independent review you could not perform.

## Definition of done

Before handing back the first result, check the integrated diff as a maintainer would. Which change would you ask the author to make before accepting it?

- Verify each required outcome through its callers, including independent paths. Which plausible wrong rule still fits the passing examples? Vary correlated inputs independently to make the predictions differ. Close demonstrated gaps in the retained tests.
- Try removing extra steps, state or abstractions. What better solution did you or a reviewer leave out? Test the deciding difference on the same inputs, including a case that might lose a guarantee. Adopt a substantially simpler or cheaper in-scope design before handoff if it preserves the contract without comparable costs elsewhere. Leave equally sound alternatives alone.
- Validate review findings. Fix confirmed defects and avoidable regressions in scope. Justify necessary costs against the requirement. Check the final diff against the request, open feedback, project conventions for code and tests, documentation and any PR claims. Correct discrepancies within your authority and flag the rest.

Rerun affected checks after the last edit, including interactions between assignments. Account for required project checks and skips.

Respect the requested output format. Report the outcome, decisive evidence, review independence and remaining risks. Withhold completion for missing proof of a requirement, a blocked decision or an unresolved material trade-off.
