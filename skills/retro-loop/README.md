# retro-loop

`retro-loop` improves the environment your coding agent works in. It helps remove bottlenecks such as **conflicting instructions, inefficient tool calls, and unreliable verification steps**. Future sessions can spend more of their time and context on the task.

Start with the findings from Matt Pocock's `retro` skill. Retro Loop checks them against the session evidence. You can also ask the agent to try an approved fix in isolation before it touches your project.

## Find and fix token leaks

Token leaks are recurring sources of unnecessary token use, such as duplicate always-loaded instructions or large tool outputs the agent never needs. Retro Loop looks for evidence of that waste in the session and proposes a fix at the source.

## Quick start

Run the install commands from your project with Node.js, `npx` and Git available. If you already installed AI Toolkit, complete step 1 and skip step 2.

### 1. Install Matt Pocock's retro skill

This uses [Matt's skills.sh install command](https://github.com/mattpocock/skills#installation-30-second-setup) with a filter for `retro` and the `writing-for-agents` skill it uses.

```sh
npx skills@latest add mattpocock/skills --skill retro --skill writing-for-agents
```

### 2. Install retro-loop

```sh
npx skills@latest add jantrw/skills --skill retro-loop
```

Choose the same Agent Skills-compatible coding agent for both installations when prompted.

### 3. Run both skills in the same conversation

1. Invoke the `retro` skill using your agent's skill selector or invocation syntax. Wait for the retrospective report.
2. Invoke `retro-loop` in the **same conversation**. It requires the completed `retro` run and its findings.

## Catch a misleading syntax check

In the current session, ask your agent to run this experiment with Node.js 22 in an empty disposable subdirectory of your project.

```text
Create first.mjs with "export const a = 1;" and second.mjs with "export const b = ;".
Set the check script in package.json to "node --check first.mjs second.mjs".
Run npm run check, then node --check second.mjs. Report both exit codes.
Leave the files unchanged after the checks.
```

The script exits successfully because Node checks only the first file. Checking the second file directly exposes the syntax error. Run `retro` on this session and ask it to assess the missed error. Then invoke `retro-loop`.

Look for a proposal to fix the check itself, for example by running `node --check first.mjs && node --check second.mjs`. Approve just that proposal, then request a simulation. The check should fail with an error in either file and pass when both are valid. After implementation, the original broken file should still make `npm run check` fail. Fixing the file would require separate approval.

## Approve changes and choose what to simulate

The agent presents numbered proposals with evidence, scope, and verification steps. Accept, reject, or request a revision for each proposal in your own words. You can refer to a proposal by number or description.

Once those decisions are settled, the agent asks which accepted proposals to simulate. The option letters are shortcuts. Plain-language replies work too.

- “Simulate all the approved proposals.”
- “Simulate just the first two we approved.”
- “Skip simulation and implement the approved changes.”

The agent applies only approved changes. If a simulation fails, the affected proposal stays out of the project and the agent asks before revising or retrying. The final report records what changed, what was verified, and what remains open. See [SKILL.md](SKILL.md) for the workflow.
