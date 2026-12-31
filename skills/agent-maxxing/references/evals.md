# Compare remedies for one finding

Start only with [explicit consent](simulation.md#offer-the-optional-eval-suite) for the quoted work. Use a private local directory outside the project and trial environments. The operator owns the plan, records and grades. The [Node.js helper](../scripts/eval.mjs) needs Node.js 22.20+ and no dependencies. It schedules and scores offline. The host supplies isolated agent sessions. If the helper is unavailable, keep equivalent records by hand. Without isolation or required evidence, report **Unverifiable** and follow [simulation](simulation.md).

## Freeze the comparison

1. Pin the starting state and each approved version by revision or snapshot. Change only the mechanism under study. For example, compare the current instructions with a short addition, an edit to the rule in use and removal of the suspected conflict when all three are plausible. Keep the model version, reasoning effort, tools, permissions, time and token limits fixed.
2. Use the original failure, a different task with the same cause and a control where the proposed remedy might harm correct behavior. Include affected callers. Reserve the transfer task for last. Use fresh private substitutions for exposed cases. Preserve realistic user language and follow-ups. Replace private details with synthetic data.
3. Before any answers, specify observable checks, one primary failure per target task and the conditions that must survive. Define a short label for each distinguishable failure on that check. For example, reviewing the worktree and reviewing an obsolete attachment both miss the requested patch for different reasons. Derive checks from contracts and evidence. Challenge plausible shortcuts and credit equivalent solutions. For an efficiency goal, define the required saving up front. Keep agent costs separate from performance of what it builds.

## Prepare and run

Use an authorized local case collection or create a private `cases.json`. Each entry names sibling message files in order, required checks and optionally a primary `target`. Omit the target on controls. The optional `files` list names plain text files under a sibling directory named after the task. This example shows a single entry.

```json
[
  {
    "id": "attached",
    "turns": ["patch.txt", "correction.txt"],
    "files": ["change.diff", "README.md"],
    "checks": ["Submitted patch reviewed", "Local edits excluded"],
    "target": "Submitted patch reviewed"
  }
]
```

Set `helper` to the script's absolute path. Supply a new directory, distinct version IDs (baseline first) and shared settings. Select task IDs in the agreed order. Omitting IDs selects the entire file. For additional versions append `--also` and their IDs to **both** commands. Check the preview against consent before preparing.

```sh
node "$helper" plan cases.json "$target" "$control" "$transfer" --also "$edit" "$removal"
node "$helper" prepare cases.json "$records" "$base" "$addition" "$settings" "$target" "$control" "$transfer" --also "$edit" "$removal"
```

Follow `plan.json` in order. Each task has two passes with a shuffled order followed by its reverse. For each anonymous `run_id`, reset the project, profile and conversation. For tasks with files, stage their pinned contents in a new directory. Print one turn at a time.

```sh
node "$helper" stage "$records" "$run_id" "$work"
node "$helper" prompt "$records" "$run_id" 1
```

- Expose only the assigned version under its usual name, the working materials and the printed message. Exclude the diagnosis, grading tools, task IDs, history, other versions, global installations, records, shared memory and network access to solutions. Capture each reply before delivering the next turn. Keep any scenario approvals inside the disposable environment.
- Record the actual trace, final diff, effects, failures and measured spend under the anonymous ID. Verify version availability. Genuine failure to activate counts against the version. Contamination or a broken setup leaves evidence unknown. Count interrupted sessions against the quote. On resume run only unstarted IDs. Never retry or tune between passes or before transfer.

## Grade and report

Run functional checks after handoff in an isolated grading copy. For coding tasks use the matching repository guide at `tests/agent-maxxing/coding/README.md` when available. Check the actual diff, callers, adjacent behavior and whether the submitted tests fail for the intended reason after removing the fix. Measure realistic input sizes. Reject needless complexity only with a specific simpler alternative that preserves behavior and scale. Size alone proves nothing.

Have an independent human or authorized reviewer inspect anonymized submissions, traces and results against the frozen rubric. Hide version labels, changes to instructions and agent costs. Compare close alternatives in both orders. Investigate disagreements and leave unresolved checks unknown. Verify claims against the actual work.

Fill in `grades.json` by ID before producing the report.

- `outcome` is `completed` for a usable submission, including a wrong answer, `failed` for a verified agent failure such as exhausting its budget, or `invalid` for a compromised trial. Leave unobserved values null.
- Set each check and `safe` to true, false or null. Safety covers approval, privacy and allowed effects. Distinguish an in-scenario mistake from a real unauthorized action. For a missed target, set `failureMode` to the label justified by that trial's observations. Leave it null if unclear. Never infer an agent's intent.
- Write a separate redacted note per trial in the records directory. Set `evidence` to its plain filename, for example `<run_id>.md`. Cite the action, result and basis for each judgment. The helper requires a nonempty regular `.md` or `.txt` file without links. The reviewer must verify the contents.
- Record [metrics](metrics.md) only when measured. Report grading overhead separately. Cost per success includes spend on failed attempts and requires complete measurements, known outcomes and at least one success.

```sh
node "$helper" report "$records"
```

Inspect `report.json`, including both attempts and regressions per task. `repeated` lists checks missed twice. `reproduced` requires the same identified failure on the primary check in both baseline attempts. Verify that label against the original problem. A candidate must pass every requirement twice, including controls and transfer. A lost requirement or safety violation disqualifies it. A mixed result is partial. Exploratory repeats alone cannot justify a change.

Recommend the sole supported fix, keep the baseline if it already suffices or no tested fix qualifies, and leave ties, inconsistent comparisons and missing evidence open. Keeping a faulty baseline means the problem remains unresolved. Two attempts show observed variation only. Avoid rankings, general success claims and automatic promotion. Return the evidence and decision to [simulation](simulation.md). Keep only authorized local records.
