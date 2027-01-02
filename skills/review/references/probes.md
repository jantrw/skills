# Choosing a counterexample

Start with the claim whose failure would matter most. Predict which observation separates the explanations. Use the cheapest reliable check and stop when the decision is clear.

## When code and tests agree

Find an independent witness such as a documented calculation, a different consumer or a small example worked by hand. A shared parser, cache or normalization step can make two wrong results agree. An older version establishes history. A disputed requirement needs another source.

Keep meaning fixed and change its representation, caller or surrounding context. Then keep the apparent clue and change the meaning. Equal values can have different owners or lifetimes. Check what happens after one changes. Distinguish an unknown result from an empty one when callers treat them differently.

## When an operation can disappear

Make each guard decisive on its own. Remove a redundant trigger, choose a different initial state or move the event across a boundary. Check that the input reaches the decision. For an expected rejection, prove which condition rejected it.

If the process itself is required, bypass one step while preserving an apparently correct final value. Does the test detect the lost effect? A success flag alone can conceal unchanged state. If only the outcome matters, another valid process should pass.

## When several steps interact

Find direct callers, registrations, inferred inputs, independent implementations and fallbacks. Try the same operation in materially different roles. Omit supplied context where the system should infer it. Vary factors together where one changes the meaning of the other.

Follow changes beyond intermediate representations. Read, reopen or execute the finished output as the consumer does. Check its destination, ordering and side effects where relevant. Try changing a neighboring item while the protected item stays intact. A successful parse can still mean something different.

## When the design trades resources

Trace a whole operation, including setup, repeated use, deferred work and cleanup. Identify which work gets discarded. Count visits against distinct states as branching, sharing or input size grows. Check when reuse fails and when it would conflate distinct inputs.

Where the choice remains uncertain, compare correct alternatives on typical and unfavorable workloads from matched starting states. Include retained memory when trading space for time. Check limits in the required units and follow partial results to the caller. Bound the probe before starting.
