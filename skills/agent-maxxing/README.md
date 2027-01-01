# agent-maxxing

Use `agent-maxxing` to learn from a coding session or compare two versions of a workflow. It runs only when you ask. The skill works on its own. Simulations require a host that can run fresh subagents.

```sh
npx skills@latest add jantrw/skills --skill agent-maxxing
```

## Review a session

Invoke the skill from the picker or name it in your request. By default it reviews the current session. You can select other sessions or supply redacted transcripts.

> Use agent-maxxing to review the attached build and test sessions. Which retries could we have avoided?

The initial review is read-only. Suppose a runner retries after a permission denial in both sessions. The agent checks whether the runner treats every error as temporary. If the runner already stops on denial, the cause might be an outdated instruction telling operators to retry manually. A retry and a correction from one incident count once.

You get numbered proposals for changes the evidence supports. You can accept, reject or revise them in your own words. After that decision you choose separately for each accepted proposal whether to simulate or apply it directly.

> Simulate the runner change. Apply the approved guide correction directly.

The agent checks the actual project even if you skip simulation. If a simulation fails or remains inconclusive, that proposal pauses. You decide whether to retry, revise or stop. If a safe simulation is unavailable, you can defer the change or explicitly choose direct application. A revised solution needs approval and its own simulation decision.

> Use agent-maxxing to review our pull request against the original issue. What did our checks establish, and what remains uncertain?

The agent compares the claims in the review with what the checks could actually observe. For example, a test might pass even if the operation never ran because its input already matched the expected result. The agent explains how to distinguish those outcomes and identifies what the test still protects. If every attempt failed an evaluation, it also checks whether the task and grader allowed a valid solution.

## Compare versions

> Use agent-maxxing to compare the current troubleshooting instructions with my shorter draft. Show me where each works better.

In the runner example, the [eval playbook](references/eval.md) starts with one baseline pilot on the denied build to check the setup. The comparison covers that build, a denied test command and a legitimate retry after a transient error. Three tasks, two versions and two attempts each take twelve runs under matched conditions. With the pilot, that makes thirteen fresh subagent runs plus grading.

Suppose your draft adds a retry rule and an example. To see what the example contributes, you can approve a third version with just the rule. That adds six runs. You decide the scope before work starts.

The agent checks actual outcomes and has anonymized results graded independently. For subjective judgments, the grader sees each pair in both orders and must explain any advantage of a longer answer against the agreed criteria. Expect a separate pilot result, counts by task, regressions, measured costs where available and the limits of the comparison. A comparison alone leaves your settings and project unchanged.

See the [workflow](SKILL.md) and [sources and licenses](THIRD-PARTY-NOTICES.md).
