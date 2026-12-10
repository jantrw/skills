# project-planning

`project-planning` guides a coding agent from a software project idea to an approved specification, an architecture design, and an implementation plan with testable tasks.

## Quick start

With Node.js 22.20 or later, npm, and Git installed, run the command and select your harness when prompted.

```sh
npx skills@latest add jantrw/skills --skill project-planning -g
```

Open your project in the selected harness, choose `project-planning` from its skill picker, and describe your idea. For example, use `/project-planning` in Claude Code or `$project-planning` in Codex.

```text
I want to build a local inventory app for my workshop.
```

## Workflow

[![Project planning flowchart showing dependency checks, consent to install missing skills, all seven planning phases in order, and specification approval before architecture design](workflow.drawio.png)](workflow.drawio.png)

The skill checks that all seven dependencies are available in your harness. If any are missing, it lists them and asks for permission to install them. The installer skips existing skills. If a skill file cannot be loaded, the agent shows you the path so you can repair it.

Each phase uses the decisions and files from earlier phases. Once the agent saves the specification, approve it in a later reply to start architecture design. The workflow ends with links to the specification, relevant architecture decision records (ADRs), the implementation plan, and the ordered task list.

See [SKILL.md](SKILL.md) for phase completion criteria. Open the [PNG](workflow.drawio.png) in Draw.io to edit the embedded diagram.

[MIT license](../../LICENSE)
