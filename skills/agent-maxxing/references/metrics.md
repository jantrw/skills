# Session metrics

Choose only measures that inform a decision. State the task boundaries, evidence source and units. Use comparable tasks and include failed attempts in costs. Count each event once across agents and logs. Subsets overlap, so never sum them into totals. Label estimates with their method and uncertainty. Report counts alongside rates. Omit unsupported measures and flag material gaps, including missing or zero denominators.

- **Total Token Usage** — Sum recorded input and output tokens across model calls. Count cached or reasoning tokens only once.
- **Context Utilization** — At a recorded turn, divide occupied context tokens by that model's context limit.
- **Redundant Context Tokens** — Estimate the share of context occupied by avoidable duplicate or irrelevant material at that turn, dividing its estimated tokens by total occupied tokens.
- **Tool Call Count** — Count distinct tool invocations in the trace, including failures and retries.
- **Redundant Tool Calls** — Count avoidable calls that added no information, progress or required verification. Cite the repeats or unused results.
- **Tool Error Rate** — Divide calls returning errors by calls with known outcomes. Separate expected negative tests and access denials from tool defects.
- **Execution Time** — Measure elapsed seconds from task start to finish using timestamps.
- **Idle Time** — Count avoidable waiting seconds with no useful work in progress. Merge overlapping intervals and substantiate avoidability.
- **Test Execution Time** — Measure seconds spent running tests from start and end events. Merge concurrent intervals.
- **Unnecessary Test Runs** — Count runs with no relevant coverage, changed conditions or verification need.
- **Retry Count** — Count attempts after the first for the same operation following failure. Separate justified retries from unchanged loops.
- **Rework Rate** — Divide completed work items reopened for correction by completed items tracked, counting each item once.
- **Review Iterations** — Count distinct review rounds per change from review and revision records.
- **Human Interventions** — Count necessary human decisions or actions to unblock work, including required approvals. Identify avoidable interruptions separately.
- **Task Success Rate** — Divide tasks that verifiably met acceptance criteria by tasks attempted in a completed cohort.
- **Cost per Successful Task** — Divide total recorded resource use across that cohort by verified successes. Keep tokens, seconds and actual charges separate.
