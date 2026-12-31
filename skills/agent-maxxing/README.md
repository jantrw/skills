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

## Choose whether to run evals

When you select a simulation, the agent asks separately about a token-intensive comparison. You get the proposed tasks, conditions, number of sessions and grading work before deciding. Skipping simulation skips evals too.

Suppose your review skill sometimes reads the working tree when you send a patch. You approve a fix and choose to simulate it. The comparison could cover the original request, a different patch, an explicit local review with an attachment, and an ambiguous request with two attachments.

> Would you like the eval suite for the review fix? Four tasks × two versions × two independent runs means 16 fresh sessions plus grading. This can use many tokens.

- “No thanks.” The ordinary simulation continues.
- “Yes, only for the review fix.” The agent compares the current and proposed versions in isolation. Other selected proposals get ordinary simulations.

The [local helper](scripts/eval.mjs) plans sessions and produces a private report. Your host runs the sessions. The report shows both attempts, lost requirements, evidence and measured resource use. A retry needs a new decision.

## Compare several remedies

> We keep adding machinery to small fixes. Compare the options for this finding before I decide what to change.

The agent [reconstructs the choice](references/design.md) from the work and the available evidence. Suppose a shorter patch drops both a lifetime guard and a second index. A demonstration that queued work now reaches a replacement explains the guard. Whether the index is needed remains open. The agent can propose a third design retaining the guard, identify the checks that would distinguish it and trace how the original decision arose.

If the evidence supports it, you can approve a comparison of the current workflow, one short instruction, a rewrite of the existing skill and removal of a conflicting rule. The agent still asks which findings to simulate and quotes the optional evals separately.

> Test a bookmark fix, a review where simplifying can hurt large files and an unfamiliar export bug? Three tasks × four versions × two runs means 24 fresh sessions plus blind grading.

The [coding cases](../../tests/agent-maxxing/coding/README.md) use disposable projects. A smaller fix that misdirects an edit or slows down exports loses. A recommendation needs a documented recurrence of the same failure and one version meeting every requirement twice. If the current version already passes, keep it. Ties and insufficient evidence stay open. Comparison alone authorizes no project edits.

## Attribution

The [eval procedure](references/evals.md) draws on Lauren Tan's [pstack eval playbook](https://github.com/cursor/plugins/blob/af458a9b16b38f5777f6961c27cd628910380dfa/pstack/skills/poteto-mode/playbooks/eval.md) for controls and blind comparisons and Ben Holmes's [Warp guide](https://www.warp.dev/blog/how-to-eval-your-coding-agents) for replaying tasks from a fixed starting point and measuring quality and cost separately.

Garry Tan's [g-harness-evals](https://github.com/garrytan/g-harness-evals) informs removal experiments and cost per success. OpenAI's [Testing Agent Skills Systematically](https://developers.openai.com/blog/eval-skills) informs executable tasks and trace-based review.

See the [sources and MIT notices](THIRD-PARTY-NOTICES.md) for the guidance drawn from Matt Pocock and Lauren Tan.
