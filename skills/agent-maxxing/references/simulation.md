# Simulation

Simulate each selected, accepted improvement separately. Confirm that the scenario can run in a temporary directory, isolated worktree, or equivalent disposable environment using synthetic or otherwise authorized test data. Keep production systems, shared resources, unrelated workspaces, and other sessions out of reach. Check command side effects as well as file paths. If safe isolation is unavailable, explain why and ask whether to defer the finding, approve a safe alternative, or explicitly waive simulation for the unchanged proposal. Pause that finding until the human answers.

## Offer the optional eval suite

For each selected finding, choose the smallest set of [verification cases](analysis.md#verification-cases) that depends on agent behavior. For coding work, prefer runnable tasks with a realistic starting project, a counterexample and a reserved transfer task. Check the fit and availability of the repository's `tests/agent-maxxing/coding` collection or reconstruct authorized examples. Keep one fixed baseline and only the approved alternatives.

When the fix changes how an agent interprets a rule, template or skill, offer trials even if you can also check the text locally. Skip the offer for purely deterministic behavior. Name the original task, a control and a transfer task. List the unchanged baseline once plus each selected alternative. Quote **tasks × versions × two independent runs** and additional grading work. Name the data, model, tools, isolation, local report location and known costs or limits. Never run a pilot to estimate costs.

Ask once for the selected proposals in the user's language. Adapt the question to the actual scope and counts.

> Would you like the optional eval suite for proposal 1? Three tasks × two versions × two runs means 12 fresh agent sessions plus grading. This can use many tokens. Choose yes, specific proposals, or no for ordinary simulation only.

**End the turn and wait.** Require a clear, current human opt-in for the quoted work. Resolve ambiguous selections before running. Honor an explicit refusal without asking again. Consent covers only those tasks and versions for this attempt. Additional runs, a new attempt or a changed comparison need fresh consent. Respect the separate restrictions on delegation.

## Run the simulation

For each selected improvement, use the accepted [verification cases](analysis.md#verification-cases) and check for likely side effects.

- **Ordinary simulation.** Reproduce the original failure on the unfixed baseline where feasible. If reproduction is infeasible, identify the missing evidence and any comparable baseline that supports a conclusion. Apply the accepted change in isolation and exercise all accepted cases under comparable conditions. For instructions, follow the old and revised text against the inputs, checking the resulting decisions and preserved constraints. Report the limits of this walkthrough separately from measured agent behavior.
- **With explicit eval consent.** Follow the [eval procedure](evals.md) for the agent-dependent cases. Its trials cover the baseline and all selected alternatives. Keep the ordinary deterministic checks.

Record setup, commands, observations and gaps. A requested comparison must pass alongside the other required checks. A failed check or regression takes priority over an aggregate gain.

| Result           | Criterion                                                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Passed**       | The change prevented or reliably detected all failures, preserved legitimate behavior and caused no observed regression. |
| **Failed**       | The expected improvement was absent or the change caused a regression.                                                   |
| **Partial**      | The change reduced the problem but left a material failure path or inconsistent detection.                               |
| **Unverifiable** | Setup, reproduction, or available evidence could not support a conclusion.                                               |

For **comparison only**, present the recommendation or explain why the result remains open. Ask for approval before applying any recommended fix. If the comparison is skipped or declined, defer unless the user selects a concrete proposal. Reuse completed verification only for the identical, passing scope. A different choice returns to proposal approval and the simulation decision.

A pass clears a fix already approved for implementation. For a failed, partial, or unverifiable outcome, stop that finding. Report what failed, what remains unknown and what additional change or evidence might help. Ask “Should I revise the solution and simulate it again?” Wait for an explicit reply before revising or retrying. A revised remedy or wider scope returns to proposal approval and a separate simulation decision. Each retry needs explicit authorization. If the human declines or defers a retry, close the finding without implementation.
