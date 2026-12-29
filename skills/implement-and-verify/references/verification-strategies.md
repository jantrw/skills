# Verification strategies

Choose checks that distinguish competing explanations.

## Check the model independently

Challenge inferences from names, types or signatures. Find real operations with similar interfaces but different effects, including external implementations the code cannot inspect. For example, are two equal values independent or do they share state?

Check a small case against a documented calculation, an independent implementation of the rule or an observed effect. An earlier release shows behavior but cannot settle a disputed requirement. For approximations establish permitted error and direction. Keep unknown, absent and disproved outcomes distinct where they have different effects.

Trace both sides of assertions. A shared parser, normalization step or cache can make two wrong results agree. If sharing is unavoidable, check the operation independently or identify the gap. Remove setup that would supply an effect the system should produce.

## Vary the inputs systematically

For each [material outcome](../SKILL.md#trace-each-material-outcome), check actual inputs and helper defaults. A property can vary across the suite while staying fixed in every relevant case.

- Hold meaning fixed and change a misleading clue. Then change meaning while keeping the clue. Predict both outcomes independently. If a pairing is invalid, find the closest legal distinction.
- For transformations consider silent reinterpretation and outright rejection. Try each sensitive form before, inside and after the rewrite where relevant. Check the reader's rules for when that form becomes ordinary data. Remove optional context on either side. Let another operation rewrite the neighbor even when the outer operation is skipped. Read the result again.
- Check order, duplication and omitted results, including behavior after success or failure.

Before another batch, compare predictions, observations and first differing decisions. If two failures look alike, vary their triggers separately. Drop redundant probes. Keep a reproducer.

## Trace the effects of shared changes

Follow changes in routing into existing fallbacks. Check what each step received and produced. Could a later step hide a missing effect behind an apparently correct final result?

When a counterexample breaks an assumption, look for the same dependency in alternative implementations, even where no code is shared. Test the assumption at the public boundary of each affected route. Confirm legitimate exceptions from the applicable requirements.

## Check the cost of the design

Use the cheapest evidence that can distinguish the designs. Trace a full operation through the caller, including repeated use and deferred work. If the choice still depends on uncertain behavior or cost, probe just that difference under comparable conditions. Avoid building a second implementation when the source or a small measurement already settles the choice.

Identify what stops repeated work. For each loop or traversal, compare total visits with distinct states. When possible, combine branching and cycles. Trace what gets recomputed on each path, especially when partial results cannot be reused. If counters are unavailable, derive how visits grow with each additional choice.

Bound time and memory. Compare cold and warm runs. Vary depth, branching, sharing and state size independently. Measure work before a limit takes effect. Verify that reuse preserves meaningful differences.

Check just below, at and above each cutoff in the required units. Trace missing or partial results to callers. Confirm any loss of precision is permitted.
