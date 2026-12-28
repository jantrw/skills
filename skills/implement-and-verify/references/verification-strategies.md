# Verification strategies

Select the checks that distinguish competing explanations. Begin with the highest consequence of a wrong assumption. Stop expanding a test family when further variants exercise the same decision and no material risk remains unexplained.

## Check the model independently

Write down the decision the software must make and the evidence it uses. Try to make that evidence ambiguous. Can two inputs share the same visible property yet require opposite decisions? Can two different inputs represent the same thing?

For a complex decision, compare small cases with an independent authority such as a runtime observation, a documented worked example or a simple exhaustive calculation. Build that reference from the contract. Sharing the production parser, normalization, cache or decision rule can reproduce its mistake. A previous release can show a change in behavior but cannot settle a disputed requirement.

Follow the evidence in both directions. Could the test pass if production and the expected value were wrong together? Could a correct implementation fail because the test requires the author's approach? Check the disputed effect directly at the public boundary. For a relation between outputs, anchor one result independently and [vary the input](#vary-the-inputs-systematically) to rule out a constant result where the contract requires a change.

Inspect existing tests as well as additions. Two implementations in different files can make the same conceptual mistake. Find a case where that model and the contract predict different observations. If a shared component is unavoidable, verify its relevant behavior separately or state exactly what remains unproven.

For approximate behavior, establish which errors are permitted and in which direction. Keep unknown, absent and disproved outcomes distinct where they have different effects. Report uncertainty if the contract leaves a consequential choice open.

## Vary the inputs systematically

Use metamorphic testing when relationships between outcomes are easier to derive than every expected result.

1. Pick a verified starting case. Derive independent dimensions from the supported input language, state transitions or public interface. Include prior state where relevant.
2. Keep the underlying meaning fixed. Change its representation, surrounding context or route through the system one at a time. Verify equivalent results at the caller. Then change one meaningful property and predict which result should differ.
3. Combine dimensions that converge on the same decision, especially when one changes how another is interpreted. Prefer one revealing interaction over an exhaustive product. Reduce any failure to the smallest case that still reaches the decision.

Cross-check at least one result independently when all variants could share a mistake. For generated cases, record the seed or a minimal reproducer and bound the work.

## Trace the effects of shared changes

Find direct callers and indirect entry points such as adapters or registrations. Group them by what they rely on. For each materially different use, compare the same inputs and initial state on the baseline and candidate. Check both newly included and newly excluded cases. Follow changed routing into existing fallback logic and verify that its assumptions hold for the new inputs.

Separate a required process from its output. If a specific operation is part of the contract, observe it without triggering it from the test. Try bypassing it while preserving the apparent result. If only the outcome is required, a different valid implementation should still pass.

## Check the cost of the design

Analyze each relevant loop and recursive subroutine separately. A bounded outer traversal can hide repeated work inside one step. Estimate distinct states, visits per state, intermediate sizes and what guarantees termination. Locate the first point that can exceed the intended bound. Include creating, copying, merging and comparing values before a limit or cache takes effect.

Use disposable processes with time and memory limits. Start small and stop once the trend or a violation is clear. Vary depth, branching, repeated work and state size independently where relevant. Contrast repeated dependencies with independent work of comparable size. Compare work counts or peak memory as well as elapsed time. Check whether equivalent work arriving via different routes is reused and whether distinct contexts are incorrectly merged.

At a cutoff, compare results just below, at and above the boundary against the independent reference. Check what information is lost, how callers handle partial results and whether valid outcomes silently disappear. If the design trades precision for cost, establish whether that trade is allowed before accepting it.
