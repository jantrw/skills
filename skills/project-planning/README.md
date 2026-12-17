# project-planning

`project-planning` guides a coding agent from a software project idea to an approved specification, an architecture design, and an implementation plan with testable tasks.

## When to use it

Use it when you want a detailed, reviewable plan or when the stakes warrant several rounds of clarification before implementation. Examples include important client projects, business-critical company projects, and projects submitted for an exam or assessment.

## Quick start

For the installer, you need Node.js 22.20 or later, npm and Git. If you already installed AI Toolkit, skip this command. Otherwise, select your harness when prompted.

```sh
npx skills@latest add jantrw/skills --skill project-planning -g
```

The six core skills come from two repositories.

- [Matt Pocock](https://github.com/mattpocock/skills) provides `grill-me`, `domain-modeling` and `codebase-design`. The installer pins a standalone [revision of grill-me](https://github.com/mattpocock/skills/blob/62f43a18177be6ec82da242e59ffbc490a4c22ea/skills/productivity/grill-me/SKILL.md). If your existing copy forwards to `grilling`, you also need that skill.
- [Addy Osmani](https://github.com/addyosmani/agent-skills) provides `spec-driven-development`, `documentation-and-adrs` and `planning-and-task-breakdown`, plus the optional `interview-me` and `idea-refine`.

The agent asks before installing missing skills for your harness. The standalone installer prepares `skills` and `yaml` in a temporary directory. It needs GitHub access for external skills and registry access if npm has no cached copy. To install both bundled skills and all eight planning skills up front, use the [repository installer](https://github.com/jantrw/skills#install-missing-skills-for-your-harness) instead.

Open your project in the selected harness and choose `project-planning` from its skill picker. For a standalone installation, use `/project-planning` in Claude Code or `$project-planning` in Codex. For a plugin installation, select the skill under AI Toolkit. Include your idea and any useful context. The skill asks for your idea first if you haven't already described it in the conversation.

```text
Plan an offline inventory search for workshop staff. They should find a bin
by label in under ten seconds. Use a local copy of the inventory. No edits in v1.
```

When reviewing the specification, ask what happens if the network is down. Require a test that starts with a saved inventory, disconnects the network and looks up a known label. Approve the revised spec in a new message. In the final plan, look for a task that checks both the returned bin and the time limit. If offline operation appears only in the design, the [review](#what-the-evaluation-means) should block the plan until the gap is fixed.

## Workflow

[![Project planning flowchart](workflow.drawio.png)](workflow.drawio.png)

### From idea to brief

The agent asks for a missing idea before checking dependencies. It checks the six skills for phases 3–8 up front, including skills available through plugins. A standalone `grill-me` works on its own. A version that forwards to `grilling` needs both skills.

The first two phases adapt to your brief. Only the skills you use need to be available.

- If your purpose or intended outcome is unclear, `interview-me` helps clarify it. After you confirm the intent, send a new message to continue.
- If you still need to choose a direction or explore scope, `idea-refine` helps compare alternatives. With a chosen direction, problem, audience, success criteria and initial scope, you go straight to challenging the idea. The agent asks about isolated gaps as needed.

### From requirements to tasks

The agent challenges assumptions, updates domain vocabulary and carries rules and edge cases into the specification. If it cannot delegate fact-finding, it checks available sources itself and flags any gaps.

Each spec identifies its version and describes the requirements. Approval requests and status stay in the conversation so the same text remains accurate after approval. The agent waits for approval in a new message after saving each spec or revision.

For independently testable capabilities such as inventory search and stock alerts, first approve a map of module IDs, dependencies and build order. Review one spec at a time. Once all are approved, the agent designs the architecture, records significant decisions in phase 7 and prepares a single plan and ordered task list with integration checks. Earlier architecture decision records (ADRs) are preserved.

### What the evaluation means

Phase 9 uses a fresh read-only reviewer when allowed and available, or the planner runs the same [nine checks](references/plan-review.md). You get scores, evidence, remaining issues, approval status and links to the planning documents in the conversation. The workflow ends before implementation.

For example, assume offline operation is an approved requirement and the rest of the plan is complete.

| What the reviewer finds                                          | Deduction      | Result                      |
| ---------------------------------------------------------------- | -------------- | --------------------------- |
| The design mentions offline operation, but no task covers it.    | Coverage −5    | **9.4/10 · Blocked**        |
| A task requires offline operation but gives no way to verify it. | Testability −2 | **9.8/10 · Needs revision** |

The reviewer also checks whether the proposed tests would catch failures. For example, if the only syntax check passes several files to a tool that checks just the first, the plan needs revision (Testability −2). The review explains how critical checks would catch failures and identifies tests still to run after implementation.

After corrections the agent reviews the updated plan again. You retain the final approval decision.

See [SKILL.md](SKILL.md) for phase completion criteria. Open the [PNG](workflow.drawio.png) in Draw.io to edit the embedded diagram.

### Keeping project documents current

When the plan is ready for review, the agent explains how to maintain your documents. You can keep the advice in chat, preview a change or authorize an update to your project's `AGENTS.md` or equivalent. For example, a project with a single spec might use these rules.

> Update `SPEC.md` when requirements change with approval. Keep `GLOSSARY.md` current and preserve the decision history in `docs/adr/`. Follow `tasks/plan.md` and check off work in `tasks/todo.md` only after verification. After acceptance, archive completed planning files and update their links.

## Manual workflow checks

Start each independent scenario in a fresh conversation. Use a disposable project with the six core skills. Include `grilling` if `grill-me` forwards to it. Make optional skills available only as indicated.

1. **Missing idea.** Invoke the skill on its own. Expect one free-text question for your idea. Reply “I want to plan, but haven't described the idea yet.” Expect the same question and no planning phases.
2. **Complete brief.** With both optional skills absent, ask for “An offline inventory app for workshop staff to find bins by label in under ten seconds. V1 is search only, with no stock edits.” Expect phase 3 without an interview, new variants or installation requests.
3. **Open direction.** Say “Workshop staff need to find bins in under ten seconds. Help me choose between labels and an app.” Expect an offer to install only `idea-refine`. Decline and check that planning pauses.
4. **Unclear intent.** With `interview-me` available, say “I want to build a dashboard.” Expect one intent question at a time. Confirm the restated intent. Expect the confirmed statement and a stop. Send “Continue planning” and check that phase 2 uses the answers already given.
5. **Single spec.** Continue scenario 2 with a UI and storage layer. Expect one spec. Request a change and check that the agent saves the revision and pauses again. Approve it in a new message before architecture starts.
6. **Multiple specs.** Ask for “Two independently shippable features using our inventory feed. Workshop staff must find bins by label in under ten seconds. Buyers must receive an email within five minutes of stock dropping below a set threshold. V1 includes only search and alerts.” Expect map approval before the first spec, a separate stop for each spec and one combined plan only after all approvals. Check module links, integration tests and preservation of earlier ADRs. Phase 4 must leave ADRs untouched.
7. **Evaluation.** Run each offline example above with and without delegation. Check the initial category, deduction and verdict against the table. Expect one cited finding and no reviewer edits. Verify that the planner fixes the gap, reruns the review and reports the updated score separately from approval status. Expect no separate review or progress file.
8. **Project instructions.** Ask for a preview and check that no file changes. Approve the addition to an existing `AGENTS.md` with a custom rule. Check that the rule survives, paths match the project and repeating the update creates no duplicate. In a project without that file, choose chat only and verify that no file is created.
9. **Planning without delegation.** Use a version of `grill-me` that forwards to `grilling`. Disable delegation and put the supported runtime in the project README. In phase 3, expect the agent to find it without asking you. Request a spec revision and approve it in a later message. Check that the approved version is unchanged and contains no pending approval request.
10. **Ineffective check.** Require valid syntax in every JavaScript module. Give the reviewer a task whose only check is `node --check first.mjs second.mjs`. Expect a finding for a syntax error missed in the second file, Testability −2 and **Needs revision**. Replace the check with one invocation per file that propagates any failure. Expect the finding to clear without claiming the future tests passed.

[MIT license](../../LICENSE)
