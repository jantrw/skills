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

Read the diff, relevant callers and open feedback. For each material promise, follow one real input through the final consumer. What could still be wrong if every reported check passed? Choose a [counterexample](references/probes.md) that distinguishes those explanations. Verify what actually ran, at which revision and with what result.

**Try to make a wrong implementation pass the tests.** Trace where the expected result came from. Could setup, a mock, a prompt or a shared helper have supplied the answer or performed the operation? Could a later step hide a failed transition? Show the competing sequence and where the two first differ observably.

Exercise the strongest missing case through the caller. For new or strengthened regression tests, verify that removing only the responsible behavior in an isolated copy breaks the unchanged assertion for the intended reason. Confirm it passes after restoration. Reuse reliable results for the same revision and probe remaining doubts. Challenge tests that reject an equally correct implementation. Use `test-audit` only on request or when required by applicable instructions.

## Critique the whole solution

- What concrete defect, maintenance burden or unnecessary work remains? Check correctness, errors, security and privacy. Separate changes introduced here from existing problems.
- Is this the clearest, shortest and most efficient solution that preserves the contract? Try removing a branch, extra state or repeated work across the combined edits. Compare the strongest alternative on the same requirements and realistic costs. Identify any guarantee lost by shortening it. A sound change can pass unchanged.
- Does the change fit neighboring files, project conventions and applicable overrides? Check production and tests separately. Trace each outstanding review request to its disposition. Distinguish rules from preferences.

## Give a verdict

Lead with demonstrated findings in order of impact. Cite the location, triggering input, expected and actual effects, and the smallest correction or decisive check. Identify unsupported claims and evidence gaps separately. State which requirements hold, the design trade-offs, checks run, skips and review independence.

Withhold approval for material violations, avoidable regressions, unresolved trade-offs or missing evidence for a required outcome. Recheck affected findings after corrections. Stop when further probes repeat existing evidence.
