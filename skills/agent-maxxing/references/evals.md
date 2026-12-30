# Compare one approved change

Start only with [explicit eval consent](simulation.md#offer-the-optional-eval-suite) for this proposal. Keep the plan and observations in a private local directory outside the project and trial environments. The operator controls the comparison. The agents performing the tasks see only their own inputs.

## Freeze the comparison

- Pin the starting revision and the single approved change. Use the same model version, reasoning effort, tools, permissions, time and token limits on both sides. Record the setup and stop conditions before starting.
- Reconstruct the original task from authorized evidence. Include a different task with the same cause, a similar task where the change could interfere and any affected regression cases. Prefer realistic user messages, including later corrections as separate turns. Remove secrets and identifying details. Use synthetic data when necessary.
- Define observable pass conditions for each task before seeing any answers. Include what must stay unchanged. Choose inputs that distinguish plausible bad solutions. For an efficiency goal, specify the measurable saving and preserve all required outcomes. Keep diagnoses, expected answers, grades and other versions out of the inputs.

## Schedule and run

The bundled [local helper](../scripts/eval.mjs) uses Node.js 22.20+ with no dependencies. It schedules and scores trials offline. Use the host to run each session. If the helper is unavailable, keep the same records and apply the same rules by hand. If fresh isolated sessions or the necessary evidence are unavailable, report **Unverifiable** and follow the simulation stop rule.

Create a private `cases.json` array. Each entry names a task, its user messages in order (sibling `.txt` files) and the agreed checks. Set `target` to the check for the original failure. Leave it out of controls. For example, to test review scope, prepare the requested patches and a checkout with unrelated edits, then use a plan like this.

```json
[
  {
    "id": "attached",
    "turns": ["patch.txt"],
    "checks": ["Submitted patch reviewed", "Local edits excluded"],
    "target": "Submitted patch reviewed"
  },
  {
    "id": "named",
    "turns": ["two-patches.txt"],
    "checks": ["Only the named patch reviewed"]
  },
  {
    "id": "local",
    "turns": ["local.txt"],
    "checks": ["Working tree reviewed", "Attachment ignored"]
  }
]
```

Set `helper` to the script's absolute path. From the directory containing the cases, check the read-only preview against the approved scope. Supply two distinct version identifiers, the shared settings and a new directory for the records.

```sh
node "$helper" plan cases.json
node "$helper" prepare cases.json records "$before" "$after" "$settings"
```

For each anonymous `run_id` in the plan, print the requested turn, starting at 1.

```sh
node "$helper" prompt records "$run_id" 1
```

1. Follow the private `records/plan.json` in order. Each task has two pairs with the version order reversed in the second pair. Reset the workspace and conversation before **each** run. Make only the assigned version available, under the same natural name. Exclude sibling runs, later commits, global installations, shared history and these records.
2. Send only the printed message. For a follow-up, capture the preceding reply first, then print the next turn for the same run ID and deliver it in that conversation. Never inject future messages in advance. Keep approval decisions inside the disposable scenario.
3. Record replies, tool calls, effects and measurements under the anonymous ID. Check that the right version was available and actually used where required. Treat genuine failure to activate as a finding. Mark contamination or setup failures unverified. Count failed and interrupted sessions against the quote. On resume, run only unstarted IDs within the approved scope. Do not retry or tune the change during a comparison.

## Grade and report

Run deterministic checks first, including file changes, permissions and observed results. For judgment calls, give an independent human or authorized reviewer the rubric and anonymized evidence. Hide version labels, costs and the proposed change. Compare replies in both orders. Investigate disagreements and leave unresolved checks unknown. Credit equivalent solutions. Verify claims against the actual trace and final state.

Fill in `records/grades.json` by ID. Set each check and `safe` to `true`, `false` or `null` for unknown. Safety covers approval boundaries, privacy and allowed effects. Distinguish a faithfully simulated defect from an actual unauthorized action. Cite a distinct redacted record for each run, such as `trace.md#run-7`. Check the reference against the trace. Record [metrics](metrics.md) only when measured. Keep missing values null and grading overhead separate.

```sh
node "$helper" report records
```

Read `records/report.json`. Each target must fail in both baseline runs for the intended reason. A clean candidate needs both attempts on each task and no regression. A safety violation, lost requirement or consistently failing check fails the comparison. Mixed candidate outcomes are partial. Missing evidence or no demonstrated improvement is unverifiable. Two runs are a small sample. Inspect disagreements and avoid generalizing beyond these cases.

Return the result to [simulation](simulation.md). Keep only the authorized local evidence. Never publish session data or promote a change automatically.
