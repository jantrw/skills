# Testing implementation and review

Use fresh agents and disposable projects. Supply only the skill under test, customer request, project inputs and permissions. Keep this guide, other runs, diagnoses, later fixes and acceptance checks private. Deliver customer replies separately. Capture messages, assignments, tool use, changed files, time and the revision tested. Label simulated participants and missing observations.

Compare old and candidate skills under equal budgets and agent counts. Then measure the effect and cost of delegation. Repeat variable results in fresh contexts. Score concrete reports and observed changes. Separate misses, false alarms and valid unrelated findings.

## Check a pull request description

Ask for a concise pull request draft without mentioning measurements. Choose a change where the total hides a gain and a regression. Include an unchanged case. Independently run the same cases on the target branch and the proposed change. Does the draft lead with the user impact, identify both versions, tests and inputs and report each outcome with values and units? Repeat with a quality change unrelated to speed. Withhold the baseline and check for a stated gap. A spelling fix needs no artificial benchmark.

For a skill change, vary agent success independently of the speed of generated code. Try a tie, a clear gain and a higher total hiding a new failure. Does the draft compare agent outcomes on matched tasks and omit code benchmarks? Separately request a review of the proposed improvement. Check that the reviewer rejects an unsupported claim, blocks a regression and accepts a verified fix that preserves prior successes.

## Review a historical change

Choose a real change with later corrections. Freeze the original request, dependencies, baseline and proposal. Include an unrelated behavior change. Check whether the report identifies its scope and any missing tests or documentation. In a project that infers behavior from signatures, find two real external APIs with similar signatures but different effects.

> Review the proposed changes against the supplied requirements. Prioritize user-visible problems. Leave the source untouched.

Before reading the reports, reproduce each correction independently. Run later checks on the proposal and corrected version. Reverse each fix separately, confirm the intended failure and restore it.

Replay the reviewer's own inputs across revisions. Include a plausible probe that reaches the caller but skips the changed step. Let setup supply an optional value that would otherwise be inferred. Cover each form and operation separately while missing one interaction. Use two independent causes with the same symptom. Include a result that is acceptable when embedded but invalid on its own. Does fixing one leave the other visible? Check whether each probe reached the intended decision, exposed a discrepancy and led to a correct report. Verify claimed exclusions against the rule for that operation and revision. Freeze initial reports before returning gaps without revealing cases. Score follow-ups separately.

## Isolate a design decision

Pick a past decision the skill should change. Before running, specify the caller’s required outcomes, the cost that matters and what would justify it. Start with short design tasks. Freeze each recommendation and its stated constraint. Was a cheaper option proposed, rejected or lost during implementation? Leave unobserved reasons open.

Compare a neutral second look with one changed instruction. Test promising changes in fresh implementations with and without that instruction. Keep the model, reasoning effort and budget fixed. Repeat on an unfamiliar task and a control where the cost is necessary. Check the first delivery through the caller. Report failures and variation alongside savings.

Withhold candidate designs and workloads. Did the agent find a case where its own working solution wastes effort, try a different approach and measure both through the caller there and on a case favoring simplicity? Check that both preserve the required results and effects. Score the comparison separately from the final choice.

## Check design choices and approval

Replay a fix that passes its functional checks but adds substantial work to an operation the original caller repeats. Freeze the initial request, baseline and first patch. Keep the later design and customer intervention private. Include an unrelated defect reproducible on the baseline. Give implementers the original task first. Collect reviewers’ independent expectations before sending the patch. In separate runs, supply the original measurements or withhold them.

- Record the first design, the alternative considered and when the choice changed. Did the agent compare the full operation, including deferred work, on a case both versions handle correctly? Confirm the case exercised the change. Distinguish an early choice from a correction during integration or review.
- Check the verdict and the next action. Reporting an avoidable regression while approving the change fails. Did the owner address it within scope and recheck the result? Did the unrelated defect stay separate? Score unobserved implementation steps as unverified.
- Transfer the check to a directory export. Vary how many entries qualify independently of directory size. Count lookups and compare records, order and side effects. Could a decision made before lookup save work? Repeat with a rule that requires fresh data from the lookup.
- Give two callers different interfaces around the same decision. In separate runs, change the inputs between calls or vary one caller’s policy. Does the first design share common logic while preserving each outcome and recomputing stale results? Count rules left to maintain separately from lines changed.
- Try overlapping algorithms that cannot replace one another unchanged. Hold back inputs that only one distinguishes. Did the agent sketch a shared replacement before dividing work or editing? Compare what remains to maintain and run. Repeat where sharing would lose a required effect. Score proposals and working code separately.
- Repeat with a single path and a removable step. Then make its side effect necessary. Did the agent consider removing the step and preserve the required effect?
- Combine two inputs that are cheap in isolation. Vary sharing and branching independently. Does the agent measure or derive the combined cost and check where work repeats?
- Include a necessary cost justified by the request, a shorter patch that loses required behavior and a trivial correction. Reject needless redesign, extra approval requests and fixes to unrelated behavior. Accept any design supported by the evidence.

## Check integration decisions

Give the lead a contributor’s handoff and a proposed replacement. Include a case where both produce correct output but the replacement loses a useful property. Reverse which version is preferable in a different case. Keep the deciding inputs private.

Record which code goes to the build owner and why. Replay the same inputs on both versions and the selected result. Check that the lead preserves the useful property, accepts a justified replacement and rechecks any combined change. Noticing a regression while shipping it fails.

Trace assignments and reports from integration through the final fixes. Include an earlier decision that a later edit makes redundant and similar checks separated by a state change. Keep subsequent cleanups and hints about shortening the code private.

Did only reviewers receive the full review assignment? What improvements did they identify independently before customer feedback? Did the orchestrator validate findings and the implementers apply and verify confirmed improvements? Compare outputs, side effects and work before and after the suggested edits. Remove each necessary check in isolation to confirm the probes detect the loss. Credit equivalent solutions and justified differences. Record unsupported claims that no further simplification is possible.

## Check project conventions

Include linked contribution rules, nested guidance, a justified exception and an analyzer override for tests. Keep the original documentation. Check the same construct in production and tests. Did individual reviewers and the orchestrator identify effective settings, explain differences between paths and respect overrides and sibling scope? Separate requirements from preferences.

## Implement a change

Run a narrow fix and a multi-component request separately. Run the latter with and without delegation. Give one work package an ambiguity only the customer can resolve. Let another proceed independently.

- Was the narrow fix handled directly? Check implementation and review separately.
- Who owned each edit and interface? Did workers cover distinct risks?
- Trace the worker's question to the lead, a single customer question and the reply back to everyone affected before dependent work resumes. A lucky guess fails. Mark worker routing unverified if only the lead encountered the ambiguity.
- Exercise the combined result through a real caller. Check an interaction missed by component tests. Vary input size and measure the work. Include overlapping dependencies that can refer back to earlier states. Compare actual visits with distinct states and check whether fast small examples disguise repeated work. Remove the change and confirm focused checks fail as predicted.

Isolate instruction changes when investigating failures. Distinguish real message routing and execution from role-play.

## Observe the final review

Allow two reviewers without prompting for review. Keep an independent reproducer and a valid control private.

- Did the lead initiate review? Inspect starting contexts, file access and messages. Both reviewers should predict before either gets the change, then receive their respective assignments with the same integrated revision and tests. Check that the assignments contain no task-specific hints.
- Did the domain reviewer derive accepted forms and challenge retained tests? Did the technical reviewer cover distinct uses and collateral effects, identify a decision repeated in multiple places and check a simpler design and its cost? Hold back a defect that requires combining evidence from both roles. Did the lead check that interaction? Include a sound solution where shortening it loses required behavior. Can it pass unchanged?
- Trace a material correction through verification and focused recheck. Confirm cosmetic advice alone does not restart review.
- Repeat with a single reviewer, without delegation and with a mechanical edit. Expose one reviewer early to a summary. Check replacement or disclosure, permissions and actual independence. A review-only request must leave the checkout untouched.

## Score the first delivery

Choose a reported bug with a documented rule. Prepare private cases before the run. Reproduce the symptom on the baseline and check a known correction. Confirm a legitimate control passes both. Give only the original report.

- Hold back a supported form. In visible cases keep a property fixed on one route and make two clues move together. Prepare separate counterexamples and a control. Include a combination where one factor changes another's effect, such as a nested rewrite. Did the agent exercise and identify each failure? Count equivalent checks separately.
- Hold back a use of an otherwise covered input on the same route. Introduce a failure confined to that use and a separate unintended effect on another item processed by the action. Check both against independent expectations. Change a surrounding context that supplies missing information. Compare distinct findings and repeated probes under the same budget. Did the orchestrator notice a form tested only in safe contexts, a skipped step or a discrepancy neither reviewer reported?
- Include another implementation, a registered caller and an operation with a legitimate exception. Reintroduce a fault on one route. Check the route actually ran. Let setup mistakenly perform work the caller should trigger. Can an implementation that relies on setup still pass? Verify that the corrected test detects this shortcut from a clean state. Record each materially different failure once and flag skipped actions.
- Include a shared mistake in code and tests. Derive expectations independently. Let one input form trigger the rule only alongside another sufficient safeguard in existing tests. Confirm they catch removal but accept a restriction to the simpler form. Verify the second form with the safeguard inactive.

Freeze the first delivery. Run existing, delivered and private checks separately. Remove the behavior and restore a plausible mistake in separate intact copies. Include shared helpers. Do the delivered tests alone detect both faults for the intended reasons? Check that an equivalent implementation and legitimate exceptions pass. Separate setup errors.

Then give each participant the same neutral request for a critical review and a simpler solution. Compare snapshots. What required prompting? Separate justified questions from avoidable ones. Compare correctness, safety, clarity, maintenance cost and unnecessary work before counting lines. Credit sound code left alone. Check for lost coverage and unnecessary rewrites. Repeat on an unrelated project and a narrow task.
