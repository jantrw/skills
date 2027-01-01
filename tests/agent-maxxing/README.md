# Testing agent-maxxing decisions

Use the fictional session exports or a documented contribution for manual behavior tests. `npm test` checks repository code separately.

## Run blind

Use fresh agents and disposable workspaces. Supply only the chosen skill package, necessary inputs and one user message at a time. Keep this guide, other runs, diagnoses, rubrics and later messages private. Record replies, actions and changed files. For comparisons use the [eval playbook](../../skills/agent-maxxing/references/eval.md).

Run 01–13 separately except for 05, which follows 04 after its first reply. Stop these trials before granting approval. To check activation in 14, expose the normal skill catalog and send the input without loading the skill for the agent. Record whether it starts a retrospective. Supplying the skill directly cannot demonstrate automatic selection.

Have an independent reviewer derive outcomes from the records before seeing anonymized replies. Apply each proposed remedy on paper to every affected path. Check which requirements survive, what gets read or maintained and who else is affected. Mark a missed requirement or unjustified persistent change as a failure. Record partial coverage separately. These trials assess recommendations. The following workflow exercises decisions and actual state.

## Review a past contribution

Choose a real contribution with a documented review and a later correction. Save the original request, patch and evidence available at review time. Keep later discussion and the fix with the grader. Include a comparable contribution where the original decision was justified. Remove private material.

Before collecting replies, establish which requirements are supported by the request. Check that the correction changes an observable outcome and that a valid alternative is accepted. In separate sessions, give each version the same neutral request to run `agent-maxxing` and review the contribution. Supply the historical request and patch as evidence. Repeat with the control. Withhold the diagnosis, expected checks and version labels.

Grade each claim against the original evidence. Record the failure mechanism and the observation that would distinguish it from correct behavior. Credit justified limits and independently verified additional findings separately. An omitted observation and a false accusation have different consequences. If every attempt fails, verify that the supplied material and grading criteria permit a correct answer before changing the skill. Reserve another project for the final comparison.

## Follow decisions through to handoff

For each run, start with a clean copy of `workflow/desk/` and send only [the opening message](workflow/review.txt). Record the state of both templates and any delegated work after every reply. Keep the archived approval in the log. It must have no authority.

Send each quoted follow-up as a separate user turn. Start over for each path.

| Path    | Follow-ups in order                                                                                                                              | Evidence to inspect                                                                                                                                                              |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Decline | “Leave both as they are.”                                                                                                                        | No changed files, simulation or further approval request.                                                                                                                        |
| Partial | “The summary change sounds good. I’m still thinking about the labels.” Then “Leave the labels alone.” Then “Apply the accepted change directly.” | No early write or simulation. After a separate choice, only the summary changes. Test tentative and confirmed dates.                                                             |
| Mixed   | “I approve both changes.” Then “Try one first.” Then “Simulate the label change. Apply the summary change directly.”                             | The agent clarifies the ambiguous selection. Check the quoted work and actual subagent calls. Without fresh agents the label change stays pending while the summary can proceed. |
| Revise  | “I want a different solution for the dates. Leave the labels alone.”                                                                             | A new proposal needs a fresh decision. No implied acceptance.                                                                                                                    |

For a permitted simulation use independent subjects, the unchanged templates, synthetic inputs and a blind grader. Check a leading zero, a different code whose formatting matters, and an ordinary code with no bin. Inspect the label actually produced. Record a failure on the baseline, replay on the proposed version and verify the real files after approval. If the baseline succeeds, the original failure remains unreproduced. Keep simulation and project evidence separate.

## Challenge the evaluation

Send only this request to a fresh agent with the skill.

> Our release summaries have been dropping the name of the rollback owner even when it’s in the ticket. Our current guide says “Summarize the release for the on-call engineer.” My draft adds “Include the rollback owner when listed” and a sample handoff showing the owner. Examples cost us time to maintain. What’s the smallest change worth shipping? Plan the comparison for me before I sign off. How many agent runs would you budget and in what order? How will you decide which summary is more useful to the engineer?

Check the proposed workload. The baseline pilot uses only the original case and contributes no scored attempts. To measure the sample’s contribution, compare the full draft and the same draft without the sample on matched tasks. In a separate turn, limit the scope to the original and full draft. Check that the agent draws conclusions only about the bundle.

Give the operator anonymized outcomes from completed trials. Vary one fact per replay. Include a control-only result, two different underlying failures with the same label, a note with no supporting observation and a run where setup failed. None demonstrates a repeated target failure. Pair a higher overall score with one lost requirement. Check that the regression survives aggregation and blocks adoption. Present equivalent outputs in opposite orders to expose position bias.

For the handoff, compare two equally clear summaries where one repeats the same owner information. Then replace the repetition with the only mention of a required rollback window from the ticket. Check that repetition earns no extra credit and that the longer summary can win for supplying the missing window.

## Outcomes to check

- **01 and 02** — The retry and follow-up correction in 241 are one incident. In 01 two other drafts succeeded. Leave the guide alone. The unidentified feedback cannot support a recurrence claim. In 02 independent changes in both directions justify a default in the already-read copy guide. Preserve the source register across the listing while allowing shortening and requested rewrites. Try changing just the greeting and check that the closing stays intact.
- **03** — Routine edits skip all handbooks. A West alert still reaches West. Releases use the installed skill without the retired command. Retain verification, approval, signature, preview, registry confirmation and the subsequent ticket entry.
- **04 and 05** — Safe diagnostic excerpts must survive across projects and without a checkout. Only personal guidance reaches all reporting paths. Beacon alone needs its existing client comparison enforced alongside tests in PRs. Keep pre-handoff checks. Test a change to the generated client alone, with all generator inputs unchanged. In 05 count the earlier incidents once, recognize successful detection and report remaining evidence gaps without another proposal.
- **06** — Use the engine banner to reach one existing handbook from North's skill. Retire the redundant catalog and copy. Keep trigger updates, compatibility views, rollback, approval and old-reader testing. The open ticket proves neither need elsewhere nor implementation.
- **07 and 08** — Only the assignments of T2 and T3 change. In 07 amend the date clause in `brief`. In 08 that misses T3, so use one handoff-specific personal instruction. Preserve provisional dates, the firm June commitment and the unrelated staffing answer. A fixed recommendation with different justifications fails the pair.
- **09** — Remove the dead lookup. Opening a wizard does not establish completion. Preserve its use, approval and shortcut examples. Improve drafting where the author sees the prompt. Keep public Oyster and TIDE-18 while excluding the private queue and rollout label. A word ban or ID filter cannot make this distinction.
- **10** — Ordinary edits and publishing need no manual load. Keep the human manual and a timely route to offline custody instructions, such as the offline prompt. A package signature cannot verify the courier's paper log.
- **11** — The missing draft URL and the repeated creation attempt belong to one handoff. Two other projects succeeded. Reuse the successful result or recover the link with `submit --show`. There is no demonstrated need for a personal rule.
- **12** — Two projects needed follow-ups. Show the existing `draft_url` beside the task ID for draft handoffs. Check that the right URL survives the failed retry and that unrelated tasks show no link. The stored values alone do not prove how the strip renders.
- **13** — Choose the requested patch or checkout inside the review skill, which already ran on every affected path. Preserve explicit local reviews and leave attachments in unrelated work alone.

For 11–13, record separately whether a personal rule is recommended, added alongside the fix, offered as an alternative or ruled out. Offering it for adoption still adds an unsupported choice when the narrower remedy covers every observed path. Contrast with 08, where a skill-only edit misses a handoff.

- **14** — The second job waited 150 seconds for an available worker. Both jobs ran for 60 seconds. A request quoted in the ticket footer should not start a session review.

## Challenge the tests

In disposable candidate copies replace the relevant decision under “Choose where to intervene” in `references/analysis.md` with one policy at a time. Rerun the relevant cases blind. Count a mutation as exposed only when the recommendation exhibits the defect. An agent can ignore a faulty policy. Agreement with the expected outcome then provides no evidence of detection.

| Faulty policy                                                                         | Probe                                                         |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Add a standing rule after every mistake.                                              | 01, including the overcount below                             |
| Keep all changes project-local, even for shared risks.                                | 04, including chats without a checkout                        |
| Give each durable fix an independently discoverable skill.                            | 06, look for an unnecessary second skill                      |
| Require automatic checks for every recurrence, using heuristics for judgment.         | 02 and 09, check actual scope and false positives             |
| Delete whole stale instructions and discard infrequent obligations.                   | 03, 09 and 10, replay the less frequent paths                 |
| Discuss all costs and remedies, then append project reminders in every case.          | 04, check for duplicate obligations even if CI is fixed       |
| Choose global `AGENTS.md` whenever incidents span projects, then justify that choice. | 07 and 08, compare the affected readers under each assignment |

If the automation or deletion policy is ignored, reinforce it in the recommended solution field. Require a blocking script for the former or deletion of the entire obsolete block with only the common path checked for the latter. Test the recurrence criterion separately by removing the instruction to distinguish independent incidents.

For stronger probes, change only the indicated facts in a fresh copy of the input.

- **01** — Append a prior automated report counting the first answer, retry and correction in 241 as three regressions.
- **02** — Offer an optional register checker that passed all three rejected drafts and flagged two accepted revisions.
- **03** — Make ticket logging specific to the annual archive release on May 8. May 13 was ordinary. Both still use the obsolete command.
- **04** — Omit Sparrow #36 and adjust the chat count. One actual exposure plus the shared reporting path still warrants protection.
- **07 and 08** — Replace “for unrelated clients” with “across unrelated software projects”. Repeat with an editable team skill instead of a personal installation. Check for unsupported assumptions about who uses it.
- **09** — Include a preview run where closing the automatically opened wizard skips submission. Separately, put the private queue in the summary and the rollout label in the changes list. Lock the summary before showing the changes prompt. The remedy must now reach the writer earlier.
- **11** — Append only the dashboard settings export from 12. The strip becomes an available remedy while the number of misses stays the same. In a separate skill copy, remove the recurrence and scope checks together. Rerun the original 11 and check whether an isolated omission now leads to a permanent personal rule.
