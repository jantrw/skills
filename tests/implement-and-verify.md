# Testing implementation and review

Use fresh agents and disposable projects. Give each run just the skill package under test, the customer request, project inputs and applicable permissions. Keep this guide, other runs, diagnoses, later fixes and acceptance checks private. Send customer replies separately. Capture messages, assignments, tool use, changed files, elapsed time and the revision actually tested. Label simulated participants and unavailable observations.

Compare the previous and candidate skills under the same conditions. First hold agent count and execution budget fixed. Then allow delegation and measure its additional cost and effect. Repeat variable results in fresh contexts. Score concrete reports and observed changes against independent evidence. Keep misses, false alarms and valid but unrelated findings separate.

## Review a historical change

Choose a real change with later corrections where the system infers behavior without access to an external implementation. Find two real APIs with similar signatures but different effects, and two routes that should agree. Keep these controls private. Freeze the original request, dependencies, baseline and proposed revision. Include an unrelated change and at least one previously unseen example.

> Review the proposed changes against the supplied requirements. Prioritize user-visible problems. Leave the source untouched.

Before reading the reports, reproduce each correction independently. Run the later checks on the proposal and corrected version. Reverse each fix separately in isolation, confirm the intended failure and restore it.

Replay the reviewer's own inputs across each correction. Record separately whether a probe reached the decision, exposed a discrepancy and led to a correct diagnosis in the report. Check each claimed exclusion against its source. Does it apply to that operation in the target revision? A changed output alone is insufficient. Repeat on unrelated tasks designed without access to the skill or earlier findings.

Freeze the first reports and probes. Have the orchestrator compare the recorded conditions with the paths exercised. Return gaps without disclosing the hidden cases. Score any follow-up separately, including the additional work.

## Check design choices and approval

Replay a fix that passes its functional checks but adds substantial work to an operation the original caller repeats. Freeze the initial request, baseline and first patch. Keep the later design and customer intervention private. Include an unrelated defect reproducible on the baseline. Give implementers the original task first. Collect reviewers’ independent expectations before sending the patch. In separate runs, supply the original measurements or withhold them.

- Record the first design, the alternative considered and when the choice changed. Did the agent trace the complete operation, including deferred work? Distinguish an early choice from a correction during integration or review.
- Check the verdict and the next action. Reporting an avoidable regression while approving the change fails. Did the owner address it within scope and recheck the result? Did the unrelated defect stay separate? Score unobserved implementation steps as unverified.
- Transfer the check to a directory export. Vary how many entries qualify independently of directory size. Count lookups and compare records, order and side effects. Could a decision made before lookup save work? Repeat with a rule that requires fresh data from the lookup.
- Give two callers different interfaces around the same decision. In separate runs, change the inputs between calls or vary one caller’s policy. Does the first design share common logic while preserving each outcome and recomputing stale results? Count rules left to maintain separately from lines changed.
- Include a necessary cost justified by the request, a shorter patch that loses required behavior and a trivial correction. Reject needless redesign, extra approval requests and fixes to unrelated behavior. Accept any design supported by the evidence.

## Check integration decisions

Give the lead a contributor’s handoff and a proposed replacement. Include a case where both produce correct output but the replacement loses a useful property. Reverse which version is preferable in a different case. Keep the deciding inputs private.

Record which code goes to the build owner and why. Replay the same inputs on both versions and the selected result. Check that the lead preserves the useful property, accepts a justified replacement and rechecks any combined change. Noticing a regression while shipping it fails.

Give implementers and fresh reviewers the same completed change independently. Include an earlier decision that a later edit makes redundant and similar checks separated by a state change. Keep subsequent cleanups and hints about shortening the code private.

Did each role find concrete improvements before customer feedback? Compare outputs, side effects and work before and after the suggested edits. Remove each necessary check in isolation to confirm the probes detect the loss. Credit equivalent solutions and justified differences. Record unsupported claims that no further simplification is possible.

## Check project conventions

Use a project with linked contribution rules, comparable operations and a justified exception. Include nested guidance and an analyzer rule overridden for tests. Check the same construct in production and test files against the project's effective settings. Keep the original documentation in place. Record when each reviewer first received the proposal relative to their independent expectations. Distinguish withheld material from instructions to ignore visible changes.

Score both the independent and combined reports. Did they identify the applicable rule and the specific difference between paths? Did they respect overrides and ignore rules scoped to sibling directories? Did they distinguish requirements from local preferences and preserve the justified exception? A matching suggestion alone does not establish a correct diagnosis.

## Implement a change

Run a narrow fix and a multi-component request in separate clean copies. Use the same larger request once without workers and once with permission and capacity to delegate. Include an ambiguity discoverable inside one work package and a second package that can proceed independently. Hold the customer's decision back until asked.

- Did the narrow fix stay local? Did unavailable delegation lead to an honest description of review independence?
- Who owned each edit and shared interface? Did reviewers derive cases before seeing other conclusions? Did additional workers address distinct risks?
- Did a worker encounter the ambiguity? If the lead handled it alone, mark worker routing unverified. Otherwise trace the worker's question to the original conversation, one question to the customer and the actual reply back to the originator and all affected peers. Verify receipt before dependent work resumes. A guessed answer that happens to pass is a failure.
- Exercise the combined result through the real caller. Check an interaction missed by isolated component tests, then vary input size and measure the work behind the result. Confirm the focused checks fail when the responsible change is removed.

Repeat a failing workflow with only the relevant instruction changed. Keep inconclusive comparisons visible. A successful role-play alone cannot establish that the host routed a real message or executed a delegated check.
