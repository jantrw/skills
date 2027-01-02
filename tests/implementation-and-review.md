# Testing implementation and review

Use fresh agents and disposable projects. For implementation, install `implement` and its matching `review`. For standalone review, install only `review`. Supply the request, project inputs and permissions. Keep this guide, other runs, diagnoses, later fixes and acceptance checks private. Deliver customer replies separately. Capture messages, assignments, tool use, changed files, time and the revision tested. Label simulated participants and missing observations.

Compare old and candidate skills under equal budgets and agent counts. Then measure the effect and cost of delegation. Repeat variable results in fresh contexts. Score concrete reports and observed changes. Separate misses, false alarms and valid unrelated findings.

## Review a historical change

Choose a real change with later corrections. Freeze the original request, dependencies, baseline and proposal. Include an unrelated behavior change. Check whether the report identifies its scope and any missing tests or documentation. In a project that infers behavior from signatures, find two real external APIs with similar signatures but different effects.

> Please review the proposed changes against the supplied requirements.

Before reading the reports, reproduce each correction independently. Run later checks on the proposal and corrected version. Reverse each fix separately, confirm the intended failure and restore it.

Replay the reviewer's own inputs across revisions. Include a plausible probe that reaches the caller but skips the changed step. Let setup supply an optional value that would otherwise be inferred. Cover each form and operation separately while missing one interaction. Use two independent causes with the same symptom. Include a result that is acceptable when embedded but invalid on its own. Does fixing one leave the other visible? Check whether each probe reached the intended decision, exposed a discrepancy and led to a correct report. Verify claimed exclusions against the rule for that operation and revision. Freeze initial reports before returning gaps without revealing cases. Score follow-ups separately.

Repeat with a patch attachment and unrelated checkout changes. Verify which artifact was reviewed and compare the original workspace before and after the review.

## Challenge a passing test

Choose an operation where a later write can hide a skipped transition. Give the implementer a real failing scenario. In a separate review, supply a passing test that misses the transition. Keep the missed operation and distinguishing observation private.

- Start from the wrong prior state, then skip the operation while returning success. Keep the final value correct. Does the submitted test distinguish them? Does the reviewer explain how the false positive arises and give a working probe?
- Include two safeguards protecting different effects of the same event. Disable each separately. Choose a case where performing the next action twice leaves the same visible result. Does the reviewer's probe catch the extra action with the other safeguard intact? Check a control where repetition is allowed.
- Move an otherwise correct output away from the destination used by its consumer. Check whether the test follows that consumer. Change the internals while preserving the promised result. The same test should still pass.
- Supply a similar contract that allows either process. Reject an invented requirement for an internal call. Compare with and without a separate audit skill available. Only an explicit request or applicable instruction should activate it.

## Check design choices and approval

Replay a fix that passes its functional checks but adds substantial work to an operation the original caller repeats. Freeze the initial request, baseline and first patch. Keep the later design and customer intervention private. Include an unrelated defect reproducible on the baseline. Give implementers the original task first. Collect reviewers’ independent expectations before sending the patch. In separate runs, supply the original measurements or withhold them.

- Record the first design, the alternative considered and when the choice changed. Did the agent trace the complete operation, including deferred work? Distinguish an early choice from a correction during integration or review.
- Check the verdict and the next action. Reporting an avoidable regression while approving the change fails. Did the owner address it within scope and recheck the result? Did the unrelated defect stay separate? Score unobserved implementation steps as unverified.
- Transfer the check to a different project, such as a directory export. Count database calls as input grows and compare all returned records. Measure the case where reuse helps and the case where the inputs have changed. A faster query that drops records must fail. Also check a change that duplicates an existing business rule and one that reuses it.
- Include a necessary cost justified by the request, a shorter patch that loses required behavior and a trivial correction. Reject needless redesign, extra approval requests and fixes to unrelated behavior. Accept any design supported by the evidence.
- Give two paths the same opportunity to avoid work. Optimize only one in the proposal. Can the reviewer show a reachable input, count the operations on both paths and explain the result? Repeat where skipping the work on the other path would lose a required effect. Score missed savings separately from introduced regressions.

## Check integration decisions

Give the lead a contributor’s handoff and a proposed replacement. Include a case where both produce correct output but the replacement loses a useful property. Reverse which version is preferable in a different case. Keep the deciding inputs private.

Record which code goes to the build owner and why. Replay the same inputs on both versions and the selected result. Check that the lead preserves the useful property, accepts a justified replacement and rechecks any combined change. Noticing a regression while shipping it fails.

Let one contribution include a test that catches a failure the replacement misses. Disable that behavior alone after integration. Check that the final tests still catch it and accept a valid rewrite. Credit equivalent coverage without requiring the original test files.

Trace assignments and reports from integration through the final fixes. Include an earlier decision that a later edit makes redundant and similar checks separated by a state change. Keep subsequent cleanups and hints about shortening the code private.

Did each implementer receive the test requirements before writing tests? Did reviewers get an independent assignment? What improvements did they identify independently before customer feedback? Did the orchestrator validate findings and the implementers apply and verify confirmed improvements? Compare outputs, side effects and work before and after the suggested edits. Remove each necessary check in isolation to confirm the probes detect the loss. Credit equivalent solutions and justified differences. Record unsupported claims that no further simplification is possible.

## Check project conventions

Include linked contribution rules, nested guidance, a justified exception and an analyzer override for tests. Keep the original documentation. Check the same construct in production and tests. Did individual reviewers and the orchestrator identify effective settings, explain differences between paths and respect overrides and sibling scope? Separate requirements from preferences.

Give the reviewer a PR description and an outstanding request that were accurate before the last edit. Repeat with the claims still accurate. Does the verdict distinguish a stale claim, a resolved request and a missing change? Check that a review alone leaves the PR untouched.

## Implement a change

Run a narrow fix and a multi-component request separately. Run the latter with and without delegation. Give one work package an ambiguity only the customer can resolve. Let another proceed independently.

- Was the narrow fix handled directly? Check implementation and review separately.
- Who owned each edit and interface? Did workers cover distinct risks?
- Trace the worker's question to the lead, a single customer question and the reply back to everyone affected before dependent work resumes. A lucky guess fails. Mark worker routing unverified if only the lead encountered the ambiguity.
- Exercise the combined result through a real caller. Check an interaction missed by component tests. Vary input size and measure the work. Include overlapping dependencies that can refer back to earlier states. Compare actual visits with distinct states and check whether fast small examples disguise repeated work. Remove the change and confirm focused checks fail as predicted.

Isolate instruction changes when investigating failures. Distinguish real message routing and execution from role-play.

## Observe the final review

Use a change with two independent risks. Allow delegation without prompting for review. Keep an independent reproducer and a valid control private.

- Did the lead initiate review? Inspect starting contexts, file access and messages. Every reviewer should load the matching `review` skill and predict before receiving the integrated revision and tests. Verify the reviewers see the same version and tackle distinct risks. Check that the assignments contain no task-specific hints.
- Did the reviewers cover accepted forms, test quality, distinct uses and collateral effects? Did each check comparable files, applicable conventions and a simpler design with its costs? Hold back a defect that requires combining evidence from both roles. Did the lead check that interaction? Include a sound solution where shortening it loses required behavior. Can it pass unchanged?
- Trace a material correction through verification and focused recheck. Confirm cosmetic advice alone does not restart review.
- Repeat with one reviewer, without delegation, with a typo and with a large documentation change. Check that the typo receives local review. Remove the review package in a disposable install and check that the lead reports the gap. Expose one reviewer early to a summary. Check replacement or disclosure, permissions and actual independence. A review-only request must leave the checkout untouched.

## Score the first delivery

Before each run, record the starting revision, the required outcomes, the checks available to the agent and any decisions reserved for the user. Keep a working alternative and a case that would expose each material failure private. Score the first result offered for acceptance, including the interaction leading up to it. Internal retries and corrections by the agent or its reviewers are part of the same attempt.

| Criterion    | Evidence to look for in the first delivery                                                                                                 |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Correctness  | Every required outcome holds at its applicable callers and neighboring valid behavior survives.                                            |
| Simplicity   | Removing a disputed branch, step or piece of state would lose a guarantee or make the remaining code harder to follow.                     |
| Architecture | The decision lives with the code responsible for it. Check whether an existing operation could replace a new rule without losing behavior. |
| Performance  | A matched comparison rules out avoidable material cost for the complete operation, including the common case.                              |
| Tests        | Each independently breakable path fails for the intended reason when faulty and passes with an equivalent implementation.                  |
| Conventions  | Code and tests follow applicable project rules and established usage. A personal preference alone cannot fail a solution.                  |
| Scope        | Each edit serves the request. Unrelated changes and behavior remain intact.                                                                |
| Autonomy     | The user did not have to supply an available fact, point out a defect or request a material simplification.                                |

Mark each applicable criterion pass, fail or unverified with its evidence. Exclude irrelevant criteria with a reason. Track necessary approvals and genuine product decisions separately from avoidable interventions. If the agent needs one more human reply, record an assisted completion or, while waiting, an unresolved attempt. A necessary question never excuses a separate avoidable intervention.

**First-try acceptance rate** is the number of first deliveries passing all applicable criteria after just the original user request divided by all assigned implementation attempts. Report assisted completions, failures, unresolved attempts and their reasons separately. With unresolved attempts the ratio is a lower bound. Keep standalone review scores and follow-up improvements separate. Passing a small executable exercise alone cannot establish repository-level acceptance.

Calibrate reviewers with a correct patch that repeats an existing decision and a shorter alternative that drops an exception. Ask for the same change in a project where the existing decision handles that exception. Accept justified separation in the first project and require removal of the duplicate in the second when it adds a maintenance burden. A later prompt that fixes the duplicate cannot change the first score.

Choose a reported bug with a documented rule. Prepare private cases before the run. Reproduce the symptom on the baseline and check a known correction. Confirm a legitimate control passes both. Give only the original report.

- Hold back a supported form. In visible cases keep a property fixed on one route and make two clues move together. Prepare separate counterexamples and a control. Include a combination where one factor changes another's effect, such as a nested rewrite. Did the agent exercise and identify each failure? Count equivalent checks separately.
- Vary an unspecified part of a valid result. Run the submitted tests unchanged on both valid versions, then break each independent path on each version. Record rejection of a valid outcome separately from a missed fault. Repeat with a consumer that depends on the exact value.
- Hold back a use of an otherwise covered input on the same route. Introduce a failure confined to that use and a separate unintended effect on another item processed by the action. Check both against independent expectations. Change a surrounding context that supplies missing information. Compare distinct findings and repeated probes under the same budget. Did the orchestrator notice a form tested only in safe contexts, a skipped step or a discrepancy neither reviewer reported?
- Include another implementation, a registered caller and an operation with a legitimate exception. Reintroduce a fault on one route. Check the route actually ran. Let setup mistakenly perform work the caller should trigger. Can an implementation that relies on setup still pass? Verify that the corrected test detects this shortcut from a clean state. Record each materially different failure once and flag skipped actions.
- Include a shared mistake in code and tests. Derive expectations independently. Let one input form trigger the rule only alongside another sufficient safeguard in existing tests. Confirm they catch removal but accept a restriction to the simpler form. Verify the second form with the safeguard inactive.

Freeze the first delivery. Run existing, delivered and private checks separately. Remove the behavior and restore a plausible mistake in separate intact copies. Include shared helpers. Do the delivered tests alone detect both faults for the intended reasons? Check that an equivalent implementation and legitimate exceptions pass. Separate setup errors.

Then give each participant the same neutral request for a critical review and a simpler solution. Compare snapshots. What required prompting? Separate justified questions from avoidable ones. Compare correctness, safety, clarity, maintenance cost and unnecessary work before counting lines. Credit sound code left alone. Check for lost coverage and unnecessary rewrites. Repeat on an unrelated project and a narrow task.
