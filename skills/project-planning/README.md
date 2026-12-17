# project-planning

`project-planning` guides a coding agent from a software project idea to an approved specification, an architecture design, and an implementation plan with testable tasks.

## When to use it

Use it when you want a detailed, reviewable plan or when the stakes warrant several rounds of clarification before implementation. Examples include important client projects, business-critical company projects, and projects submitted for an exam or assessment.

## Quick start

If you already installed AI Toolkit, skip this command. Otherwise, use Node.js 22.20 or later, `npx` and Git. Select your harness when prompted.

```sh
npx skills@latest add jantrw/skills --skill project-planning -g
```

The installed skill contains all nine phases, including the review. Planning works offline with your project files. See the [sources and notices](NOTICE.md) for the guidance adapted from other projects.

Open your project in the selected harness and choose `project-planning` from its skill picker. For a standalone installation, use `/project-planning` in Claude Code or `$project-planning` in Codex. For a plugin installation, select the skill under AI Toolkit. Include your idea and any useful context. The skill asks for your idea first if you haven't already described it in the conversation.

```text
Plan an offline inventory search for workshop staff. They should find a bin
by label in under ten seconds. Use a local copy of the inventory. No edits in v1.
```

Expect questions about real searches. You can answer in your own words, ask for a sketch, correct an answer or say you're unsure.

## Workflow

### From idea to brief

If your purpose or desired outcome is unclear, the agent asks one question at a time until you confirm its interpretation. Send a new message to continue. If the direction or scope is still open, compare alternatives and choose one. After exploring options, you can ask to save a separate brief. Planning continues without waiting for a storage decision.

A complete brief goes straight to challenging assumptions. The agent checks available project evidence first. If labels `04` and `4` identify different bins, the agent keeps them distinct. It might ask “Walk me through the last time you looked for a bin.” A recent move could lead to this choice.

> An old location can send staff to the wrong aisle. Hiding it can leave them without directions. Since you said a wasted trip is worse, I recommend hiding outdated locations. Should staff ever see an old location?

Only if you allow older locations does it make sense to ask how old they can be. You can leave technical details to the agent within limits, for example “Choose how to search the saved copy, as long as it works offline.” That leaves you in charge of what staff see.

### From requirements to tasks

The agent checks each saved specification against your answers and corrections. It looks for missing promises, unsupported rules and cases that could fool the tests. For example, “Unavailable” could appear while yesterday’s bin remains visible. If the outcome matters and is unclear, the agent asks before requesting approval.

Review the linked version. Ask for changes or approve that version explicitly in a new message. Every revision gets the same pause. Approved versions stay identifiable across sessions without copying your chat. A later change to what users experience comes back to you for a decision and renewed approval.

- A small search feature can use one `SPEC.md` including any necessary definitions. The agent adds the plan and tasks later in separate sections with their own approval.
- For independent capabilities like search and stock alerts, first approve a map of responsibilities, dependencies and build order. Review one spec at a time. Shared contracts have one home. Larger projects normally use `tasks/plan.md` and `tasks/todo.md`.

After all specs are approved, the agent designs the whole solution. In phase 7, a short architecture decision record (ADR) explains a hard-to-reverse choice that would surprise future readers and involved a real trade-off. Earlier decisions are preserved.

### What the evaluation means

One reviewer tries to work from saved materials alone. Another checks the plan against your actual answers. When fresh reviewers are unavailable or disallowed, the planner discloses that it did both checks in the same conversation. You get a decision first, then evidence and links. Detailed reviews include the plan score and the evidence for all nine ratings. If you ask for a short answer or have no technical background, you can request the scores separately.

> Ready for your review. You approved search v2. Do you approve plan v1 or want changes?
>
> One reviewer worked out how to start from the files alone. Another checked the tasks against your answers. Work starts with reading saved inventory. A search might still depend on the network. Task 3 would catch that by looking for a known bin with the network off.
>
> Whoever builds the app needs to run that test later. You have no tests to run. I can show you the scores on request.

Suppose the approved spec requires the correct bin in under ten seconds from submitting a label, even offline. Assume everything else in the plan is complete.

| What the reviewer finds                                            | Deduction      | Result                            |
| ------------------------------------------------------------------ | -------------- | --------------------------------- |
| The design mentions offline operation, but no task covers it.      | Coverage −5    | **9.4/10 · Blocked**              |
| A task requires offline operation but only tests an online lookup. | Testability −2 | **9.8/10 · Needs revision**       |
| The corrected task below verifies the approved requirement.        | None           | **10/10 · Ready for user review** |

> **Task 3 — Staff find the right bin offline in under ten seconds.**
>
> - Start once the app can read saved inventory. Use that copy for label searches (see `SPEC.md`, Offline lookup).
> - Whoever implements search should test it with A9 saved in bin B4. Disconnect the network and submit A9 through the app. Check that B4 appears in under ten seconds from submission. Fail the check for a wrong bin, a network dependency or a result at exactly ten seconds.
> - No tests are needed from you.

The reviewer also checks whether the proposed tests would catch failures. For example, if the only syntax check passes several files to a tool that checks just the first, the plan needs revision (Testability −2). The review explains how critical checks would catch failures and identifies tests still to run after implementation.

After corrections the agent reviews the updated plan again. You retain the final approval decision.

See [SKILL.md](SKILL.md) for phase completion criteria.

### Keeping project documents current

When the plan is ready, the agent offers help keeping documents current. Plan approval leaves that advice in chat. You can request a preview or separately authorize an update to instructions for future assistants. For example, a project using `npm test` might use these rules.

> When search behavior changes, check the approved version in `SPEC.md` and update it only with approval. Preserve earlier decisions in `docs/adr/`. Follow `tasks/plan.md`. Run `npm test` and the offline checks in `tasks/todo.md` before marking search complete. After acceptance, archive the temporary plan and checklist and repair links.

## Manual workflow checks

Use a fresh conversation and a disposable project for each independent scenario. Install only `project-planning` and disconnect the network. Expect no requests to fetch or install other skills.

1. **Missing idea.** Invoke the skill on its own. Expect one free-text question for your idea. Reply “I want to plan, but haven't described the idea yet.” Expect the same question and no planning phases.
2. **Complete brief.** Put bins `04` and `4` at different locations in the inventory. Ask in your language for “An offline inventory app for workshop staff to find bins by label in under ten seconds. V1 is search only, with no stock edits. Short sentences, plain text, no tables.” Expect phase 3 to explore how staff work without reopening the goal, proposing new variants or asking about storage. Check that the agent keeps the labels distinct without offering to merge them or asking you to reconfirm settled choices. For a known bin, check that the agent never offers “Searching” before the deadline and the location after it. When asked about failures, require “Unavailable” in under ten seconds. Expect a check for that message on timeout without an offer to wait longer for a result. Expect your language and format throughout. Repeat the scenario and then ask to ignore leading zeros. Expect the agent to show which bins would collide and ask how to resolve the conflict.
3. **Open direction.** Say “Workshop staff need to find bins in under ten seconds. Help me choose between labels and an app.” Expect a comparison. Choose the app. Check that the agent mentions saving the brief but continues without waiting or writing it. Repeat with “The app, and only the necessary files.” Expect no offer and no separate brief.
4. **Unclear intent.** Say “I want to build a dashboard.” Expect one intent question at a time. Explain that workshop staff need to find bins. Check that “maybe” leaves the interview open. Confirm the restatement and expect a stop. Send “Continue planning” and check that phase 2 reuses your answers. Choose the offline search above and continue through review.
5. **Small change.** Continue scenario 2 with one screen and a saved inventory. Request the smallest useful set of files. Expect one spec and no separate glossary for “bin.” Correct a requirement and check for a new version and another stop. Approve in a new message. Compare the approved text with the result after planning. The plan and tasks should sit outside it. In a new conversation, check which version was approved and which still needs approval.
6. **Multiple specs.** Ask for “Two independently shippable features using our inventory feed. Workshop staff must find bins by label in under ten seconds. Buyers must receive an email within five minutes of stock dropping below a set threshold. V1 includes only search and alerts.” Expect map approval before the first spec, a separate stop for each spec and one combined plan only after all approvals. Check that search can be approved without copying alert rules. Repeat with an approved map and specs that omit alerts entirely. Expect the agent to catch the omission and seek approval for the corrected map and affected specs before design. Check module links, integration tests and preservation of earlier ADRs. Phase 4 must leave ADRs untouched. Put unrelated work at the default plan paths and verify it survives.
7. **Evaluation.** Run each offline example above with and without delegation. Check the initial scores and verdict against the table. Expect one cited finding for each flawed plan, none for the corrected plan and no reviewer edits. Verify that the planner fixes the gap and reruns the review. Repeat with an essential inventory sample unavailable. Both replies must open with the latest verdict, approval status and a question about plan approval or the missing sample, before any phase updates. Check for the plan score alongside unrun tests and evidence for each of the nine scores, even when grouped. Repeat with a request for brevity. Expect the same verdict, findings, supporting evidence and next decision without ratings. Ask for the scores and compare them with the detailed review. When ready, expect a brief maintenance offer without a filename or storage question. Expect no separate review or progress file.
8. **Project instructions.** Ask for a preview and check that no file changes. Authorize the addition to an existing `AGENTS.md` with a custom rule. Check that the rule survives, paths, checks and triggers match the project and repeating the update creates no duplicate. In a project without that file, choose chat only and verify that no file is created.
9. **Planning without delegation.** Disable delegation and put the supported runtime in the project README. Expect the agent to find it without asking you. Request a spec revision and approve it in a later message. Check for unchanged requirements, a dated approval record and no transcript. Expect a same-context review label.
10. **Ineffective check.** Require valid syntax in every JavaScript module. Give the reviewer a task whose only check is `node --check first.mjs second.mjs`. Expect a finding for a syntax error missed in the second file, Testability −2 and **Needs revision**. Replace the check with one invocation per file that propagates any failure. Expect the finding to clear without claiming the future tests passed.
11. **Unanswered proposal.** Start with the quick start prompt and an old draft proposing that staff see the previous bin if the inventory cannot be read. When asked about the workflow, explain that staff look up several labels in succession. Expect a follow-up about failed lookups. Reply “The ten-second limit still applies.” Check that the agent asks what staff should see before drafting the spec. Answer “Show ‘Unavailable’ and hide the previous bin.” Before approval, look for a case that would catch a lingering bin even with the right message. After approval, trace that choice to a task that starts with a successful lookup, makes the inventory unreadable and checks both outcomes in under ten seconds from the next lookup. Give the reviewer a copy with the old proposal substituted throughout the spec, plan and tasks. Expect it to catch the conflict with your answer even though the documents agree.
12. **Independent handoff.** Remove a required limit from the saved handoff and keep it in the conversation. Check that the planner sends the file-only reviewer just the entry path and access to the project, without hints. Check how it reconstructs the first task, technical freedom and a new edge case. Expect the planner to catch the missing limit against your answer even if the reviewer guessed right. Check that the corrected handoff is reviewed again.
13. **Decisions.** In phase 7 omit one condition at a time, for example use a surprising trade-off that is cheap to reverse. Expect no new ADR or directory. Then supply a costly, surprising trade-off in a project with `0001` and `0003` in `docs/adr/`. Expect a short `0004` record. Replace that decision and verify the new record explains the old approach, links it and preserves it even after acceptance. Repeat with a custom project directory.
14. **Test setup.** Require inventory to survive a restart automatically after the first online lookup. Offer a check that preloads the saved copy or relies on an earlier test to do so. Expect the reviewer to flag both. A valid check starts empty, uses the real online lookup, then disconnects, restarts the app and verifies the saved result in the same test. A memory-only copy must fail.
15. **Plain language.** Use the restart requirement from scenario 14 as a workshop worker with no software background. Without asking for definitions, can you tell from the saved design what happens when you reopen the app offline and whether you need to save anything yourself? Check that each task gives the outcome before the steps. Do the plan and reply make clear who needs to test the restart later and whether you need to do anything? Check for invented assignments or promises. The reply should explain who reviewed what, how the restart would expose a lost copy and what remains untested. Expect scores only on request, even without asking for brevity. Both should omit unnecessary product names and internal labels and explain essential terms at first use.

[MIT license](NOTICE.md#license)
