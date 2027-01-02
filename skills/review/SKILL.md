---
name: review
description: Use to independently verify a proposed change, patch or test against its requirements, or to perform the final review for implement. Report concrete findings and supporting evidence.
---

# Review

Leave the original workspace untouched. Review the requested artifact against its actual baseline, including relevant pending files. Inspect commands before running them. Use disposable copies with safe inputs and no live credentials or services. Report unsafe or unavailable checks.

## Form an independent expectation

Before opening the change or its tests, use the request, project rules and baseline to predict a failure and a legitimate control. Sketch the simplest approach that might satisfy both. If already exposed, disclose it and ground your predictions in an independent source.

When delegated, return predictions to the coordinator before receiving the proposal. Work independently on your assigned risk. Every reviewer also checks the integrated design and conventions below. Report to the coordinator without delegating further.

## Challenge the evidence

Read the diff, relevant callers and open feedback. Work in both directions. Follow each material promise to the final consumer. Then walk the changed decisions, including safeguards and optimizations outside the reported symptom. For each distinct effect, identify a reachable input and the observation that would distinguish its absence. Group only cases with the same failure and evidence.

**Try to make a wrong implementation pass the tests.** Match each changed safeguard to the assertion that should fail without it. Remove one at a time, keeping neighboring checks intact. For a state change, trace the next action from the new state. What if it were skipped or ran once more? Replay the actual test inputs through both sequences. If they converge, show why and give a [counterexample](references/probes.md) that makes the difference visible. Check whether setup, mocks, prompts or shared helpers supplied the outcome.

Exercise missing cases through the caller. For new or strengthened regression tests, verify the predicted failure in isolation and rerun after restoration. If execution is unavailable, trace the exact inputs to the assertions and label the result static. Reuse reliable results for the same revision. Challenge tests that reject an equally correct implementation. Use `test-audit` only on request or when required by applicable instructions.

## Critique the whole solution

- What concrete defect, maintenance burden or unnecessary work remains? Check correctness, errors, security and privacy. Separate changes introduced here from existing problems.
- When a change avoids work, find every route to that operation. Take an input that benefits on one route through each applicable alternative. Follow the work to its first use or rejection and count the difference. Report a missed saving separately from a regression. Check that avoiding the work preserves order and side effects.
- Try removing a branch, extra state or an abstraction. Could one operation or algorithm replace separate decisions or passes? Compare the strongest simpler design on the same inputs, including a case where reuse might lose a guarantee. Show the difference in behavior, clarity or cost. When solutions were combined, verify that their proven safeguards and effective tests survived.
- Does the final diff match the documentation and PR claims? Trace each outstanding review request to its disposition. Check neighboring examples, conventions and applicable overrides separately for production and tests. Distinguish rules from preferences.

## Definition of done

Before calling a surprising effect a defect, check a nearby case without the suspected cause. Which requirement rules out the observed behavior? If the evidence allows either outcome, describe the choice and its consequences as an open question.

Before handing back the first review, resolve questions the supplied evidence can answer. Would you accept the integrated change as it stands? Check that each edit serves the request and that the caller, tests, design, costs and project conventions support the verdict.

Lead with demonstrated findings in order of impact. Cite the location, triggering input, expected and actual effects, and the smallest correction or decisive check. Explain what the correction preserves. State which requirements hold, relevant design trade-offs, checks run, skips and review independence.

Withhold approval for material violations, avoidable regressions, unresolved material trade-offs or missing evidence for a required outcome. Require a substantially simpler or cheaper in-scope design when the evidence shows it preserves the contract without comparable costs elsewhere. Accept equally sound alternatives. Recheck affected findings after corrections. Stop when further probes repeat existing evidence.
