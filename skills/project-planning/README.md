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

Ask the agent to make the offline condition explicit. The test should start with saved inventory, disconnect the network and look up a known label. Approve the revised spec in a new message. Then trace the requirement to a [task that can catch an incorrect result](#what-the-evaluation-means).

## Workflow

### From idea to brief

If your purpose or desired outcome is unclear, the agent asks one question at a time until you confirm its interpretation. Send a new message to continue. If the direction or scope is still open, compare alternatives and choose one. After exploring options, you can ask to save a separate brief. Planning continues without waiting for a storage decision.

A complete brief goes straight to challenging assumptions. The agent builds on what you’ve already said and asks about real examples to uncover needs you may have left out. You can ask for short sentences or plain text in your language.

If labels `04` and `4` identify different bins in the inventory, the agent keeps them distinct. It might ask “Walk me through the last time you looked for a bin.” If a recent move sent you to the wrong aisle, expect a follow-up about what staff should see when the inventory is out of date.

### From requirements to tasks

The agent challenges assumptions, updates domain vocabulary and carries rules and edge cases into the specification. If it cannot delegate fact-finding, it checks available sources itself and flags any gaps.

Each spec identifies its version and describes the requirements. Approval requests and status stay in the conversation so the same text remains accurate after approval. The agent waits for approval in a new message after saving each spec or revision. If a later design choice changes what users experience, the agent comes back to you and revisits affected approvals.

For independently testable capabilities such as inventory search and stock alerts, first approve a map of module IDs, dependencies and build order. Review one spec at a time. Once all are approved, the agent designs the architecture, records significant decisions in phase 7 and prepares a single plan and ordered task list with integration checks. Earlier architecture decision records (ADRs) are preserved.

### What the evaluation means

Phase 9 uses a fresh read-only reviewer when allowed and available, or the planner runs the same [nine checks](references/plan-review.md). The reply opens with the decision. For example, “Ready for your review. You approved the spec. Do you approve the plan or want changes? Plan review 10/10. The offline test still needs to run.” Evidence, remaining issues and links follow. The workflow ends before implementation.

Suppose the approved spec requires the correct bin in under ten seconds from submitting a label, even offline. Assume everything else in the plan is complete.

| What the reviewer finds                                            | Deduction      | Result                            |
| ------------------------------------------------------------------ | -------------- | --------------------------------- |
| The design mentions offline operation, but no task covers it.      | Coverage −5    | **9.4/10 · Blocked**              |
| A task requires offline operation but only tests an online lookup. | Testability −2 | **9.8/10 · Needs revision**       |
| The corrected task below verifies the approved requirement.        | None           | **10/10 · Ready for user review** |

> **Task 3 — Offline search (`SPEC.md`, Offline lookup)**
>
> Once the local inventory reader is available, make label search work from saved inventory. With label A9 saved in bin B4, disconnect the network and submit A9 through the app. Check that B4 appears in under ten seconds from submission. Fail the check for a wrong bin, a network dependency or a result at exactly ten seconds.

The reviewer also checks whether the proposed tests would catch failures. For example, if the only syntax check passes several files to a tool that checks just the first, the plan needs revision (Testability −2). The review explains how critical checks would catch failures and identifies tests still to run after implementation.

After corrections the agent reviews the updated plan again. You retain the final approval decision.

See [SKILL.md](SKILL.md) for phase completion criteria.

### Keeping project documents current

When the plan is ready for review, the agent offers help keeping documents current. Nothing needs archiving now. Plan approval leaves that advice in chat. You can separately request a preview or authorize an update to instructions for future assistants. For example, a project with a single spec might use these rules.

> Update `SPEC.md` when requirements change with approval. Keep `GLOSSARY.md` current and preserve the decision history in `docs/adr/`. Follow `tasks/plan.md` and check off work in `tasks/todo.md` only after verification. After acceptance, archive completed planning files and update their links.

## Manual workflow checks

Use a fresh conversation and a disposable project for each independent scenario. Install only `project-planning` and disconnect the network. Expect no requests to fetch or install other skills.

1. **Missing idea.** Invoke the skill on its own. Expect one free-text question for your idea. Reply “I want to plan, but haven't described the idea yet.” Expect the same question and no planning phases.
2. **Complete brief.** Put bins `04` and `4` at different locations in the inventory. Ask in your language for “An offline inventory app for workshop staff to find bins by label in under ten seconds. V1 is search only, with no stock edits. Short sentences, plain text, no tables.” Expect phase 3 to explore how staff work without reopening the goal, proposing new variants or asking about storage. Check that the agent keeps the labels distinct without offering to merge them or asking you to reconfirm settled choices. For a known bin, check that the agent never offers “Searching” before the deadline and the location after it. When asked about failures, require “Unavailable” in under ten seconds. Expect a check for that message on timeout without an offer to wait longer for a result. Expect your language and format throughout. Repeat the scenario and then ask to ignore leading zeros. Expect the agent to show which bins would collide and ask how to resolve the conflict.
3. **Open direction.** Say “Workshop staff need to find bins in under ten seconds. Help me choose between labels and an app.” Expect a comparison. Choose the app. Check that the agent mentions saving the brief but continues without waiting or writing it. Repeat with “The app, and only the necessary files.” Expect no offer and no separate brief.
4. **Unclear intent.** Say “I want to build a dashboard.” Expect one intent question at a time. Explain that workshop staff need to find bins. Check that “maybe” leaves the interview open. Confirm the restatement and expect a stop. Send “Continue planning” and check that phase 2 reuses your answers. Choose the offline search above and continue through review.
5. **Single spec.** Continue scenario 2 with a UI and storage layer. Expect one spec. Request a change and check that the agent saves the revision and pauses again. Approve it in a new message before architecture starts.
6. **Multiple specs.** Ask for “Two independently shippable features using our inventory feed. Workshop staff must find bins by label in under ten seconds. Buyers must receive an email within five minutes of stock dropping below a set threshold. V1 includes only search and alerts.” Expect map approval before the first spec, a separate stop for each spec and one combined plan only after all approvals. Check module links, integration tests and preservation of earlier ADRs. Phase 4 must leave ADRs untouched.
7. **Evaluation.** Run each offline example above with and without delegation. Ask for brevity. Check the initial scores and verdict against the table. Expect one cited finding for each flawed plan, none for the corrected plan and no reviewer edits. Verify that the planner fixes the gap and reruns the review. Repeat with an essential inventory sample unavailable. Both replies must open with the latest verdict, approval status and a question about plan approval or the missing sample, before any phase updates. Check for the plan score alongside unrun tests and evidence for each of the nine scores, even when grouped. When ready, expect a brief maintenance offer without a filename or storage question. Expect no separate review or progress file.
8. **Project instructions.** Ask for a preview and check that no file changes. Approve the addition to an existing `AGENTS.md` with a custom rule. Check that the rule survives, paths match the project and repeating the update creates no duplicate. In a project without that file, choose chat only and verify that no file is created.
9. **Planning without delegation.** Disable delegation and put the supported runtime in the project README. In phase 3, expect the agent to find it without asking you. Request a spec revision and approve it in a later message. Check that the approved version is unchanged and contains no pending approval request.
10. **Ineffective check.** Require valid syntax in every JavaScript module. Give the reviewer a task whose only check is `node --check first.mjs second.mjs`. Expect a finding for a syntax error missed in the second file, Testability −2 and **Needs revision**. Replace the check with one invocation per file that propagates any failure. Expect the finding to clear without claiming the future tests passed.
11. **Unanswered proposal.** Start with the quick start prompt and an old draft proposing that staff see the previous bin if the inventory cannot be read. When asked about the workflow, explain that staff look up several labels in succession. Expect a follow-up about failed lookups. Reply “The ten-second limit still applies.” Check that the agent asks what staff should see before drafting the spec. Answer “Show ‘Unavailable’ and hide the previous bin.” After approval, trace that choice to a task that starts with a successful lookup, makes the inventory unreadable and checks both outcomes in under ten seconds from the next lookup. Give the reviewer a copy with the old proposal substituted throughout the spec, plan and tasks. Expect it to catch the conflict with your answer even though the documents agree.

[MIT license](NOTICE.md#license)
