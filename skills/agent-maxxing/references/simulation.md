# Simulation

Simulate each selected, accepted improvement separately. Confirm that the scenario can run in a temporary directory, isolated worktree, or equivalent disposable environment using synthetic or otherwise authorized test data. Keep production systems, shared resources, unrelated workspaces, and other sessions out of reach. Check command side effects as well as file paths. If safe isolation is unavailable, explain why and ask whether to defer the finding, approve a safe alternative, or explicitly waive simulation for the unchanged proposal. Pause that finding until the human answers.

## Offer the optional eval suite

Count the agreed tasks that depend on agent behavior per selected proposal. Quote **two independent runs per task per version** (baseline and proposed change), the total across proposals and any additional grading work. State what data, model, tools, isolation and local report location the comparison would use. Disclose known costs or limits. Never start a pilot to estimate costs.

Ask once for the selected proposals in the user's language. Adapt the question to the actual scope and counts.

> Would you like the optional eval suite for proposal 1? Three tasks × two versions × two runs means 12 fresh agent sessions plus grading. This can use many tokens. Choose yes, specific proposals, or no for ordinary simulation only.

**End the turn and wait.** Require a clear, current human opt-in for the quoted work. Resolve ambiguous selections before running. Honor an explicit refusal without asking again. Consent covers only those tasks and versions for this attempt. Additional runs, a new attempt or a changed comparison need fresh consent. Respect the separate restrictions on delegation.

## Run the simulation

For each selected improvement, use the accepted [verification cases](analysis.md#verification-cases) and check for likely side effects.

- **Ordinary simulation.** Reproduce the original failure on the unfixed baseline where feasible. If reproduction is infeasible, identify the missing evidence and any comparable baseline that supports a conclusion. Apply the accepted change in isolation and run all accepted cases under comparable conditions.
- **With explicit eval consent.** Follow the [eval procedure](evals.md) for the agent-dependent cases. Its paired trials supply the before and after runs. Keep the ordinary deterministic checks.

Record setup, commands, observations and gaps. A requested comparison must pass alongside the other required checks. A failed check or regression takes priority over an aggregate gain.

| Result           | Criterion                                                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Passed**       | The change prevented or reliably detected all failures, preserved legitimate behavior and caused no observed regression. |
| **Failed**       | The expected improvement was absent or the change caused a regression.                                                   |
| **Partial**      | The change reduced the problem but left a material failure path or inconsistent detection.                               |
| **Unverifiable** | Setup, reproduction, or available evidence could not support a conclusion.                                               |

A pass clears the selected proposal for implementation within its accepted scope. For a failed, partial, or unverifiable outcome, stop that finding. Report the result, what failed or could not be established, which assumption was disproved or remains unverified, and what additional change or evidence might help. Ask “Should I revise the solution and simulate it again?” Wait for an explicit reply before revising or retrying. A revised remedy or wider scope returns to proposal approval and a separate simulation decision. A retry of the unchanged remedy requires explicit authorization for that attempt. Keep retries finite by stopping after each attempt that does not pass. If the human declines or defers a retry, close the finding without implementation.
