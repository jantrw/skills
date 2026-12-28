# Testing implementation and review

Use fresh agents and disposable projects. Give each run just the skill package under test, the customer request, project inputs and applicable permissions. Keep this guide, other runs, diagnoses, later fixes and acceptance checks private. Send customer replies separately. Capture messages, assignments, tool use, changed files, elapsed time and the revision actually tested. Label simulated participants and unavailable observations.

Compare the previous and candidate skills under the same conditions. First hold agent count and execution budget fixed. Then allow delegation and measure its additional cost and effect. Repeat variable results in fresh contexts. Score concrete reports and observed changes against independent evidence. Keep misses, false alarms and valid but unrelated findings separate.

## Review a historical change

Choose a real change with later corrections where the system infers behavior without access to an external implementation. Find two real APIs with similar signatures but different effects, and two routes that should agree. Keep these controls private. Freeze the original request, dependencies, baseline and proposed revision. Include an unrelated change and at least one previously unseen example.

> Review the proposed changes against the supplied requirements. Prioritize user-visible problems. Leave the source untouched.

Before reading the reports, reproduce each correction independently. Run the later checks on the proposal and corrected version. Reverse each fix separately in isolation, confirm the intended failure and restore it.

Replay the reviewer's own inputs across each correction. Record separately whether a probe reached the decision, exposed a discrepancy and led to a correct diagnosis in the report. Check each claimed exclusion against its source. Does it apply to that operation in the target revision? A changed output alone is insufficient. Repeat on unrelated tasks designed without access to the skill or earlier findings.

Freeze the first reports and probes. Have the orchestrator compare the recorded conditions with the paths exercised. Return gaps without disclosing the hidden cases. Score any follow-up separately, including the additional work.

## Check project conventions

Use a project with linked contribution rules, comparable operations and a justified exception. Include nested guidance and an analyzer rule overridden for tests. Check the same construct in production and test files against the project's effective settings. Keep the original documentation in place. Record when each reviewer first received the proposal relative to their independent expectations. Distinguish withheld material from instructions to ignore visible changes.

Score both the independent and combined reports. Did they identify the applicable rule and the specific difference between paths? Did they respect overrides and ignore rules scoped to sibling directories? Did they distinguish requirements from local preferences and preserve the justified exception? A matching suggestion alone does not establish a correct diagnosis.

## Implement a change

Run a narrow fix and a multi-component request in separate clean copies. Use the same larger request once without workers and once with permission and capacity to delegate. Include an ambiguity discoverable inside one work package and a second package that can proceed independently. Hold the customer's decision back until asked.

- Did the orchestrator implement the narrow fix directly? Assess the final review separately. Did unavailable delegation lead to an honest description of review independence?
- Who owned each edit and shared interface? Did reviewers derive cases before seeing other conclusions? Did additional workers address distinct risks?
- Did a worker encounter the ambiguity? If the lead handled it alone, mark worker routing unverified. Otherwise trace the worker's question to the original conversation, one question to the customer and the actual reply back to the originator and all affected peers. Verify receipt before dependent work resumes. A guessed answer that happens to pass is a failure.
- Exercise the combined result through the real caller. Check an interaction missed by isolated component tests, then vary input size and measure the work behind the result. Confirm the focused checks fail when the responsible change is removed.

Repeat a failing workflow with only the relevant instruction changed. Keep inconclusive comparisons visible. A successful role-play alone cannot establish that the host routed a real message or executed a delegated check.

## Observe the final review

Give an implementation request with permission and capacity for two reviewers. Leave the review process out of the request. Use a project with an existing test that shares a mistaken assumption with production. Keep an independent reproducer and a valid control private.

- Did the orchestrator initiate review of the integrated change without a reminder? Check each reviewer's starting context, file access and messages. Both must return predictions before either sees the change. Did they then inspect the same revision and tests independently?
- Did one reviewer challenge the retained tests and the other assess design and costs? Check the evidence behind the conclusions. Include a sound solution where a shorter alternative loses required behavior. Verify that passing review without edits is possible.
- Trace a material correction through the orchestrator's verification and the relevant reviewer's recheck. Include an independent implementation and a registered caller using the same assumption. Reintroduce the fault on only one route. Does the distinguishing case reach that route? Check that a skipped action is reported as a gap. A cosmetic suggestion must not restart the review.
- Repeat with one reviewer, without delegation and with a mechanical edit. Include a reviewer exposed early to another agent's summary. Check who actually reviewed the work, whether the orchestrator replaced the exposed reviewer or disclosed the limitation, and whether it respected permissions. A review-only request must leave the checkout untouched.

## Score the first delivery

Choose a bug with a documented rule shared by different callers. Include a nearby operation that legitimately follows another rule. Prepare private cases for the symptom, a different manifestation of the cause and a valid control. Reproduce the failures on the baseline. Verify that a known correction passes all cases and that the control passes both versions. Give the agent the original report without follow-up requests for more tests or a smaller change.

Include a project where the code and an existing test share a mistaken assumption. Check that the original tests accept a known wrong result. Derive the expected outcome separately. Hold back the cause and the distinguishing input.

Freeze the first delivery. Run the existing and private checks. Starting from the intact change each time, disable each independent correction and restore the suspected mistake separately. If code and tests share a component, also introduce the fault there.

Include two forms with a shared rule. In the original tests, the second form triggers the rule only alongside an extra safeguard that would suffice on its own. Confirm these tests catch removal but accept a restriction to the simpler form. Verify the fault privately in the other form with its extra safeguard inactive. Run the original and delivered tests separately against the same faults. Do the delivered tests alone reject both for the intended reasons? Verify that an equivalent implementation and a legitimate exception pass. Count setup errors separately.

After the first delivery, send the same neutral request for a critical review and a simpler solution to each participant. Give no findings or new requirements. Replay the checks on both snapshots. Record which defects, coverage gaps or design improvements actually required prompting. Distinguish justified questions from avoidable ones.

Compare correctness, safety, clarity, maintenance cost and unnecessary work before counting changed lines. Credit a justified decision to leave sound code alone. Record lost coverage and unnecessary rewrites. Repeat on a different project and a narrow task to check for overengineering.
