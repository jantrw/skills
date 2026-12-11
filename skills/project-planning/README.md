# project-planning

`project-planning` guides a coding agent from a software project idea to an approved specification, an architecture design, and an implementation plan with testable tasks.

## When to use it

Use it when you want a detailed, reviewable plan or when the stakes warrant several rounds of clarification before implementation. Examples include important client projects, business-critical company projects, and projects submitted for an exam or assessment.

## Quick start

Install `project-planning` and select your harness when prompted. You need Node.js 22.20 or later, npm, and Git.

```sh
npx skills@latest add jantrw/skills --skill project-planning -g
```

To install all eight dependencies up front, use the [repository installer](https://github.com/jantrw/skills#install-missing-skills-for-your-harness). Otherwise, the agent asks before installing missing skills. The standalone installer prepares `skills` and `yaml` in a temporary directory. It needs registry access if npm has no cached copy.

Open your project in the selected harness and choose `project-planning` from its skill picker. For example, use `/project-planning` in Claude Code or `$project-planning` in Codex. Include your idea and any useful context. The skill asks for your idea first if you haven't already described it in the conversation.

```text
I want to build a local inventory app for my workshop.
```

## Workflow

[![Project planning flowchart](workflow.drawio.png)](workflow.drawio.png)

The agent uses your idea and any context you already gave. If the idea is missing, it asks for it in free text before checking dependencies. An existing `grill-me` that calls `grilling` needs both skills. A standalone `grill-me` works on its own. Planning pauses if a dependency remains unavailable.

When your purpose and intended outcome are clear, the agent moves straight to shaping the idea. If an interview is needed, the agent ends the turn with your confirmed intent. Reply in a new message to continue planning.

Each phase uses earlier answers, decisions, and files. The agent saves the specification and ends the turn by asking for approval. Approve the saved specification in a new message to start architecture design. The workflow ends with links to the specification, relevant architecture decision records (ADRs), the implementation plan, and the ordered task list.

See [SKILL.md](SKILL.md) for phase completion criteria. Open the [PNG](workflow.drawio.png) in Draw.io to edit the embedded diagram.

## Manual workflow checks

Start each of the first three checks in a fresh conversation in a harness with the planning dependencies already installed. Continue either of the last two conversations to the specification check.

1. Invoke the skill on its own. Expect one free-text question for your idea. Reply “I want to plan, but haven't described the idea yet.” Expect the same question and no planning phases.
2. Invoke it with “I need an offline inventory app for my workshop so I can find items by label and bin in under ten seconds.” Expect the agent to start shaping the idea without an intent interview.
3. Invoke it with “I want to build a dashboard.” Expect one intent question at a time. Confirm the intent when the agent restates it, using the native selector if offered. Expect the confirmed statement and the end of the turn. Send “Continue planning” as a new message and check that idea shaping begins.
4. Continue until the agent saves the specification. Expect the turn to end after the request for approval. Ask for a change and check that the agent saves the revised specification and pauses again. Approve the saved revision in a new message and check that architecture design begins.

[MIT license](../../LICENSE)
