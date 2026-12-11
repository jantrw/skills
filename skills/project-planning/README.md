# project-planning

`project-planning` guides a coding agent from a software project idea to an approved specification, an architecture design, and an implementation plan with testable tasks.

## When to use it

Use it when you want a detailed, reviewable plan or when the stakes warrant several rounds of clarification before implementation. Examples include important client projects, business-critical company projects, and projects submitted for an exam or assessment.

## Quick start

Use the [repository installer](../../README.md#install-missing-skills-for-your-harness) to install `project-planning` and all eight dependencies together. To install the skill on its own, run the command and select your harness when prompted. Both paths require Node.js 22.20 or later, npm, and Git.

```sh
npx skills@latest add jantrw/skills --skill project-planning -g
```

Open your project in the selected harness and choose `project-planning` from its skill picker. For example, use `/project-planning` in Claude Code or `$project-planning` in Codex. Include your idea and any useful context. If you invoke the skill on its own, it asks for your idea first.

```text
I want to build a local inventory app for my workshop.
```

## Workflow

[![Project planning flowchart showing idea intake, dependency checks, the intent check and optional interview, and specification approval before architecture design](workflow.drawio.png)](workflow.drawio.png)

With an idea in hand, the skill checks all eight dependencies. If any skills are missing, the agent lists them and asks for permission to install them. The installer skips existing skills.



Each phase uses earlier answers, decisions, and files. Once the agent saves the specification, approve it in a later reply to start architecture design. The workflow ends with links to the specification, relevant architecture decision records (ADRs), the implementation plan, and the ordered task list.

See [SKILL.md](SKILL.md) for phase completion criteria. Open the [PNG](workflow.drawio.png) in Draw.io to edit the embedded diagram.

[MIT license](../../LICENSE)
