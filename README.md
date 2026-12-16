# Agent Skills

AI Toolkit bundles two skills for coding agents.

- [Project Planning](skills/project-planning/README.md) turns an idea into an approved specification and a plan with testable tasks. It asks before installing missing planning skills.
- [Retro Loop](skills/retro-loop/README.md) checks retrospective findings against session evidence and lets you simulate approved fixes before applying them. Install Matt Pocock's `retro` and `writing-for-agents` separately.

[![Latest release](https://img.shields.io/github/v/release/jantrw/skills?label=release)](https://github.com/jantrw/skills/releases/latest)
[![Checks on main](https://github.com/jantrw/skills/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/jantrw/skills/actions/workflows/check.yml)
[![Codex](https://img.shields.io/badge/Codex-3F4A6B)](https://developers.openai.com/codex/skills)
[![Claude Code](https://img.shields.io/badge/Claude_Code-A34831?logo=claude&logoColor=white)](https://code.claude.com/docs/en/skills)
[![Cursor](https://img.shields.io/badge/Cursor-303742?logo=cursor&logoColor=white)](https://cursor.com/docs/context/skills)
[![OpenCode](https://img.shields.io/badge/OpenCode-57437B?logo=opencode&logoColor=white)](https://opencode.ai/docs/skills)
[![Goose](https://img.shields.io/badge/Goose-365561)](https://goose-docs.ai/docs/guides/context-engineering/using-skills/)
[![Hermes Agent](https://img.shields.io/badge/Hermes_Agent-3C526A)](https://hermes-agent.nousresearch.com/docs/user-guide/features/skills)
[![Oh My Pi](https://img.shields.io/badge/Oh_My_Pi-57437B)](https://github.com/can1357/oh-my-pi/blob/main/docs/config-usage.md)
[![T3 Code](https://img.shields.io/badge/T3_Code-465272)](https://github.com/pingdotgg/t3code/blob/main/docs/user/composer.md#commands-and-skills)
[![Gemini CLI](https://img.shields.io/badge/Gemini_CLI-33558C?logo=googlegemini&logoColor=white)](https://geminicli.com/docs/cli/skills/)
[![GitHub Copilot](https://img.shields.io/badge/GitHub_Copilot-443F68?logo=githubcopilot&logoColor=white)](https://docs.github.com/en/copilot/concepts/customizations/agent-skills)
[![OpenClaw](https://img.shields.io/badge/OpenClaw-844D42)](https://docs.openclaw.ai/tools/skills)

See all [agents supported by the `skills` CLI](https://github.com/vercel-labs/skills/blob/main/docs/agents.md).

## Install skills

Choose one installation method per harness to avoid duplicate skills.

### Install as a plugin

The plugin includes both skills. Their external prerequisites install separately. Plugins update automatically when marketplace auto-updates are enabled.

If you installed `jantrw-skills`, uninstall it, refresh the `jantrw` marketplace and install `ai-toolkit@jantrw`.

<details>
<summary><strong>Codex</strong></summary>

```sh
codex plugin marketplace add jantrw/skills
codex plugin add ai-toolkit@jantrw
```

</details>

<details>
<summary><strong>Claude Code</strong></summary>

Claude Code also installs the development dependencies listed in the repository lockfile.

```sh
claude plugin marketplace add jantrw/skills
claude plugin install ai-toolkit@jantrw
```

</details>

<details>
<summary><strong>GitHub Copilot CLI</strong></summary>

```sh
copilot plugin marketplace add jantrw/skills
copilot plugin install ai-toolkit@jantrw
```

</details>

### Install with npm or npx

Requires Node.js 22.20 or later.

<a name="install-missing-skills-for-your-harness"></a>

<details>
<summary><strong>Install missing skills for your harness</strong></summary>

From a checkout on Linux, Windows 11, or macOS with Git installed, choose your harness.

The repository installer adds missing skills globally, including both bundled skills and the core and optional planning skills. Install the [Retro Loop prerequisites](skills/retro-loop/README.md#quick-start) separately. This example uses Claude Code.

```sh
npm run install:skills -- --agent claude-code
```

The bundled installer supports Claude Code (`claude-code`), Codex (`codex`), Cursor (`cursor`), Gemini CLI (`gemini-cli`), GitHub Copilot (`github-copilot`), and OpenCode (`opencode`). The default `universal` target writes to `~/.agents/skills` for harnesses that read that shared directory. For other harnesses, use the `skills` CLI commands below.

</details>

<details>
<summary><strong>Install all skills globally</strong></summary>

```sh
npx skills@latest add jantrw/skills --all -g
```

`--all` selects every skill and all agents that support global installation.

</details>

<details>
<summary><strong>Install skills interactively</strong></summary>

```sh
npx skills@latest add jantrw/skills
```

</details>

<details>
<summary><strong>Install one skill interactively</strong></summary>

```sh
npx skills@latest add jantrw/skills --skill retro-loop
```

Replace `retro-loop` with the name of the skill you want.

</details>

<details>
<summary><strong>Install all skills globally and choose the target agents</strong></summary>

```sh
npx skills@latest add jantrw/skills --skill "*" -g
```

`--skill "*"` selects every skill. `-g` fixes the installation scope to global.

</details>

<details>
<summary><strong>List all available skills</strong></summary>

```sh
npx skills@latest add jantrw/skills --list
```

</details>

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development setup, checks, and releases.

## License

[MIT](LICENSE)
