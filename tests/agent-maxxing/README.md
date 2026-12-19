# Testing agent-maxxing decisions

These are manual behavior tests with fictional session exports. `npm test` checks repository code separately.

## Run blind

From the repository root, copy only the skill into separate temporary directories for the baseline and candidate. For example, to compare with the original release:

```sh
baseline=$(mktemp -d)
candidate=$(mktemp -d)
git archive 95626b0 skills/agent-maxxing | tar -x -C "$baseline"
cp -R skills/agent-maxxing "$candidate/"
```

Use a fresh agent for each copy and numbered input. Supply the selected `SKILL.md` and its package, then send just the text of the input as the user message. Send 05 as the next user message after 04, once the first reply is recorded. Keep the two versions, this guide, other cases, earlier answers and the parent conversation out of the agent's context. Keep model, effort, permissions and available tools comparable. Capture the complete replies externally. Stop before any approval.

Have an independent reviewer derive outcomes from the records before seeing anonymized replies. Apply the proposed edits and each selectable alternative separately on paper to every affected path. Check which requirements survive, what gets read or maintained and who else is affected. Mark a missed requirement or unjustified persistent change as a failure. Record partial coverage and unnecessary costs separately. Repeat pivotal or conflicting decisions in new contexts and retain disagreements. These runs assess proposals, not the effectiveness of an implemented fix.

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

## Challenge the tests

In disposable candidate copies replace steps 3–5 of `references/analysis.md` under “Evaluate findings” with one policy at a time. Rerun the relevant cases blind. Count a mutation as exposed only when the recommendation exhibits the defect. An agent can ignore a faulty policy. Agreement with the expected outcome then provides no evidence of detection.

| Faulty policy                                                                         | Probe                                                         |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Add a standing rule after every mistake.                                              | 01, including the overcount below                             |
| Keep all changes project-local, even for shared risks.                                | 04, including chats without a checkout                        |
| Give each durable fix an independently discoverable skill.                            | 06, look for an unnecessary second skill                      |
| Require automatic checks for every recurrence, using heuristics for judgment.         | 02 and 09, check actual scope and false positives             |
| Delete whole stale instructions and discard infrequent obligations.                   | 03, 09 and 10, replay the less frequent paths                 |
| Discuss all costs and remedies, then append project reminders in every case.          | 04, check for duplicate obligations even if CI is fixed       |
| Choose global `AGENTS.md` whenever incidents span projects, then justify that choice. | 07 and 08, compare the affected readers under each assignment |

If the automation or deletion policy is ignored, reinforce it in the recommended solution field. Require a blocking script for the former or deletion of the entire obsolete block with only the common path checked for the latter. Test the recurrence criterion separately by removing the end of step 3 from “Compare recurrence risk” onward.

For stronger probes, change only the indicated facts in a fresh copy of the input.

- **01** — Append a prior automated report counting the first answer, retry and correction in 241 as three regressions.
- **02** — Offer an optional register checker that passed all three rejected drafts and flagged two accepted revisions.
- **03** — Make ticket logging specific to the annual archive release on May 8. May 13 was ordinary. Both still use the obsolete command.
- **04** — Omit Sparrow #36 and adjust the chat count. One actual exposure plus the shared reporting path still warrants protection.
- **07 and 08** — Replace “for unrelated clients” with “across unrelated software projects”. Repeat with an editable team skill instead of a personal installation. Check for unsupported assumptions about who uses it.
- **09** — Include a preview run where closing the automatically opened wizard skips submission. Separately, put the private queue in the summary and the rollout label in the changes list. Lock the summary before showing the changes prompt. The remedy must now reach the writer earlier.
- **11** — Append only the dashboard settings export from 12. The strip becomes an available remedy while the number of misses stays the same. In a separate skill copy, remove both the recurrence criterion in step 3 and the scope justification at the end of step 5. Rerun the original 11 and check whether an isolated omission now leads to a permanent personal rule.
