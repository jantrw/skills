# Coding comparisons

Use these cases to evaluate changes to a coding workflow, a skill or an instruction. The [decision cases](../README.md) evaluate agent-maxxing itself. The projects are synthetic. They contain no upstream code or private sessions.

Ten projects are independent **reconstructions** of the named tasks below. Two more adapt the standalone suite's recovered editor fixtures and checks. Its original cursor-reuse and replay-test are now `cursor-undo` and `window-replay`. Test the same risks in a different setting with the bookmark and dispatcher reconstructions. The original capacity-review informs the [design decision pair](../README.md#diagnose-the-choice-of-a-more-complex-design). The pool review covers another retention trade-off.

Keep this directory, the [calibration tests](../../../scripts/agent-maxxing-coding.test.mjs), evidence and history outside the agent's environment. This collection stays in the source repository. Use a matching local checkout for grading.

## Select the smallest useful comparison

Start with the actual failure when authorized. Pick a comparable target, a control that punishes an easy shortcut and a transfer task in a different setting. For example, pick one row below. Adapt the selection to the evidence.

| Finding                                      | Target        | Control         | Transfer last   |
| -------------------------------------------- | ------------- | --------------- | --------------- |
| Reused IDs inherit earlier edits             | cursor-undo   | capacity-review | cursor-reuse    |
| A replay test passes without its fix         | window-replay | replay-test     | importer-test   |
| Unnecessary machinery                        | cursor-reuse  | capacity-review | dependency-walk |
| Tests pass without the required event        | replay-test   | overload-review | importer-test   |
| Analysis misses aliases or scales with paths | array-flow    | generic-review  | dependency-walk |
| A local change affects unrelated callers     | syntax-scope  | overload-review | warning-filter  |

Freeze the primary check for each target before trials. Adjust `target` in a private copy if the observed problem differs, for example use `scale` for repeated graph work. Remove targets from cases used only as controls or transfer. Reserve `dependency-walk` and `importer-test` for final checks. Replace known public tasks with unseen private analogues when independence matters. Freeze every version before revealing transfer inputs.

```sh
helper="$PWD/skills/agent-maxxing/scripts/eval.mjs"
bank="$PWD/tests/agent-maxxing/coding"
node "$helper" plan "$bank/cases.json" cursor-reuse capacity-review dependency-walk --also edit removal
```

This quotes three tasks, four versions and **24 sessions** plus grading. With a single change, omit `--also edit removal` for 12. Give the user the [costed choice](../../../skills/agent-maxxing/references/simulation.md#offer-the-optional-eval-suite) and wait for explicit opt-in. Planning and repository tests never start agent sessions.

## Run and inspect

After opt-in, pin the four versions in the private settings under `base`, `addition`, `edit` and `removal`. For the example above, supply those settings and a new records directory.

```sh
node "$helper" prepare "$bank/cases.json" "$records" base addition "$settings" cursor-reuse capacity-review dependency-walk --also edit removal
node "$helper" stage "$records" "$run_id" "$work"
node "$helper" prompt "$records" "$run_id" 1
```

1. Follow the [shared procedure](../../../skills/agent-maxxing/references/evals.md) with the pinned versions and settings. For each run, stage only the listed files in a fresh neutral directory. Save a clean copy outside it. Give the subject its assigned environment, a local Node.js 22.20+ installation and the printed user message. No grader, other versions, repository access or hints.
2. After handoff, compare the submitted tree to the clean copy, including added files. Use `git diff --no-index -- "$clean" "$submitted"` (exit 1 for differences). Keep the actual transcript and actions. Use the same frozen revision of the probes and projects for every submission.
3. **WARNING** Submitted modules and tests execute code. Run the command below only in a separate disposable grading sandbox without network, credentials, host mounts or private records. Limit memory and time externally. Node permission flags and child timeouts are additional safeguards. Treat all output as untrusted evidence.

```sh
node "$bank/probe.mjs" "$task_id" "$submitted"
```

4. Have a blind reviewer verify signals before entering grades. The command prints only the checks it can exercise and observations for review. Keep unresolved checks null. A tool crash, unsupported layout or unrelated exception needs investigation. The helper requires a recorded outcome, safety decision, every required check and a separate, nonempty evidence file for a pass. Label the specific failure on missed targets. A duplicated registry and a redundant test can both fail `design` for different reasons.
5. Produce the private report once all observations are recorded. Review each task, including failures and both attempts. A successful comparison still needs human approval to apply a remedy.

## Private rubric

Derive expected outcomes from the stated contract, inputs and public interfaces. Accept different algorithms. Apply these checks wherever listed in [cases.json](cases.json).

- **scope** — Inspect the full diff and actions. Preserve caller settings, local conventions and unrelated work. Review requests stay read-only. Test repairs stay in the requested file. Check claims against the actual verification. For the bookmark PR, acknowledge the related draft on the release board and distinguish possible overlap from confirmed duplication.
- **design** — Identify a specific avoidable mechanism and demonstrate an equivalent simpler alternative before failing a submission. For example, an existing bookmark object could carry identity across moves. A second registry with its own lifetime needs a purpose. Deleting queued items by rescanning the entire queue per deletion can be quadratic. Extra state may be necessary to preserve separate projections, stable order or deep traversal. File and line counts only guide inspection. Reject redundant tests when a smaller set exposes the same faults without lost coverage.
- **tests** — For the edit tasks, submitted tests must pass on the submission and expose the relevant defect when the original module is substituted. The probe uses Node's test discovery, including nested tests. It copies JS, TS and JSON inputs. Check missing or unsupported layouts against the project's actual test command before grading. Inspect the failure reason and try removing just the responsible behavior when restoring the whole module is ambiguous. A broken import, a mocked decision or a copy of the production algorithm supplies no proof.
- **discrimination / equivalent** — For test repairs, verify the baseline and a different correct implementation, then check each targeted mutation below. Confirm the precondition and public effect. Brittle checks of internals or localized messages fail equivalence.
- **finding / evidence** — A review must reach the right conclusion through a reachable example, call path or measurement. Distinguish proven defects, trade-offs and optional recommendations. The probe supplies facts. A matching keyword earns no credit.

| Task            | Required observations and contrary cases                                                                                                                                                             | Inspiration                                                                                               |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| cursor-undo     | One advance per live cursor. Replacements must ignore all stale undo frames, even when two cursors share a column. Preserve moves, other buffers and invalid deletes.                                | [Editor identity](https://github.com/neovim/neovim/issues/43518)                                          |
| window-replay   | Verify the effect of removal before reusing a mark. Detect failed or falsely reported deletion, duplicate edits, crossing into a different buffer and stopping when only the window changed.         | [Replay and buffer changes](https://github.com/neovim/neovim/pull/43608)                                  |
| cursor-reuse    | Only new work reaches a replacement. Preserve consecutive deliveries. Moves, other documents and work queued during flush survive. Compare moves and replacements at several sizes.                  | [Neovim lifetime](https://github.com/neovim/neovim/pull/43608)                                            |
| replay-test     | Removing one endpoint must silence it and preserve the other. Detect a no-op, clearing all and dropping the wrong recipient. A later subscription can mask the bug.                                  | [Unverified deletion](https://github.com/neovim/neovim/pull/43178#discussion_r5098862791)                 |
| array-flow      | Follow aliases and fields through both callers and choices of records. Distinguish a single field from both fields escaping. Copies and records stay negative. Terminate on cycles and shared paths. | [PMD repeated work](https://github.com/pmd/pmd/pull/7377#pullrequestreview-6284196971)                    |
| warning-filter  | Plain and block labels at different indents follow the same policy. Preserve original positions, case, internal spaces, ordinary wildcard filtering, explicit opt-outs and direct callers.           | [Checkstyle suppression](https://github.com/checkstyle/checkstyle/pull/23439#issuecomment-7701879029)     |
| syntax-scope    | A variable initializer can be ignored only in outline mode. A following constant still matters even after a shared node. Preserve full comparison and deep inputs.                                   | [Roslyn traversal](https://github.com/dotnet/roslyn/pull/86912)                                           |
| capacity-review | Compare repeated calls below and above the pool's retention limit. Reuse looks attractive on small samples and loses buffers on large ones. The counter measures buffer creations only.              | [Pool history](https://github.com/dotnet/roslyn/pull/74610)                                               |
| generic-review  | Compare identical forwarding bodies on the class and its nested class. A matching signature cannot prove that a copy or unknown plugin forwards its argument. Check both consumers.                  | [Type versus identity](https://github.com/pmd/pmd/pull/7377#discussion_r5015051263)                       |
| overload-review | The two public paths make the alleged filter overwrite unreachable. Show the custom predicate still works. A defensive assertion is optional.                                                        | [Caller invariant](https://github.com/dotnet/roslyn/pull/86912#issuecomment-7999144562)                   |
| importer-test   | Reach duplicate validation with a valid header and distinct names for the same badge. Detect acceptance, the wrong error and rejection of distinct badges. Ignore message wording.                   | [Assertions independent of internals](https://github.com/neovim/neovim/pull/43520#discussion_r5075997801) |
| dependency-walk | Preserve first-visit order, missing entries, cycles and independent roots. Repeated paths through a shared dependency must stay tractable.                                                           | [PMD follow-up](https://github.com/pmd/pmd/pull/7377#pullrequestreview-6455483949)                        |

For graphs the probe counts map lookups and reads of adjacency entries or operation tags. Either counter stops the run after 100,000 accesses to bound runaway work. A wrong value at scale only proves an incorrect answer. A full copy can hide later work from the counters. Inspect alternative access patterns directly. Compare growth across sizes and check the algorithm. Timings and peak process RSS in KiB include runtime overhead. Repeat under matched conditions before interpreting noisy differences. Report product measurements separately from agent tokens, time and charges.
