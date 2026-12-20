# agent-maxxing

Review one or more coding sessions for wasted time, tokens and effort. The agent traces failures to their causes, proposes fixes for recurring problems and verifies the changes you approve.

## Quick start

With Git and Node.js 22.20 or later, run this command in your project and select your agent when prompted.

```sh
npx skills@latest add jantrw/skills --skill agent-maxxing
```

Invoke `agent-maxxing` once from your agent's skill picker. It reviews the current session by default. You can also specify sessions and supply transcripts or retrospectives.

> Review the attached build and test sessions. Which retries could we have avoided?

The review is read-only.

Suppose a shared runner retried both commands after permission denials because it treated every error as temporary. Expect one proposal to repair the runner. If the runner already stops on denial and an obsolete instruction prompts manual retries, the agent can recommend deleting that instruction. If the fix already works or the logs leave the cause unclear, the review explains why and ends without asking for approval.

## Approve changes and choose what to simulate

The agent presents numbered proposals with evidence, scope, and verification steps. Accept, reject, or request a revision for each proposal in your own words. You can refer to a proposal by number or description.

Once those decisions are settled, the agent asks which accepted proposals to simulate. The option letters are shortcuts. Plain-language replies work too.

- “Simulate all the approved proposals.”
- “Simulate the first two we approved and implement the other approved changes directly.”
- “Skip simulation and implement the approved changes.”

The agent applies only approved changes. If a simulation fails, the affected proposal stays out of the project and the agent asks before revising or retrying.

In the runner example, both build and test must stop after the first permission denial. If the policy allows retries after both connection resets and timeouts, the agent verifies that each still triggers a retry. Checking just one would miss a fix that retries only that error. The agent checks these outcomes in the project even if you skip simulation. The final report separates what changed, simulation results, project evidence and open questions. See [SKILL.md](SKILL.md) for the workflow.

## Attribution

See the [source and MIT notice](THIRD-PARTY-NOTICES.md) for the guidance adapted from Matt Pocock's work.
