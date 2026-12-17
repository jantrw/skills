# agent-maxxing

Review a coding session for wasted time, tokens and effort. The agent checks what happened, proposes fixes for recurring problems and verifies the changes you approve.

## Quick start

With Node.js 22.20 or later, run this command in your project and select your agent when prompted.

```sh
npx skills@latest add jantrw/skills --skill agent-maxxing
```

Invoke `agent-maxxing` once from your agent's skill picker. It reviews the current session by default. You can also specify a session and supply a transcript or retrospective.

> Review yesterday's test migration using the attached transcript. Check what the retrospective missed and whether we could have avoided any retries.

No other skill or prior report is required. The review is read-only. For example, if the same command failed three times with identical permission errors, expect a proposal to stop after the first denial and seek the narrowest necessary access. A successful retry after an approved access change is useful verification.

## Approve changes and choose what to simulate

The agent presents numbered proposals with evidence, scope, and verification steps. Accept, reject, or request a revision for each proposal in your own words. You can refer to a proposal by number or description.

Once those decisions are settled, the agent asks which accepted proposals to simulate. The option letters are shortcuts. Plain-language replies work too.

- “Simulate all the approved proposals.”
- “Simulate just the first two we approved.”
- “Skip simulation and implement the approved changes.”

The agent applies only approved changes. If a simulation fails, the affected proposal stays out of the project and the agent asks before revising or retrying. The final report records what changed, what was verified, and what remains open. See [SKILL.md](SKILL.md) for the workflow.

## Attribution

See the [source and MIT notice](THIRD-PARTY-NOTICES.md) for the guidance adapted from Matt Pocock's work.
