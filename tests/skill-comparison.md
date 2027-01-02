# Implementation, review and retrospective results

The split made `review` a separate skill. **These six tasks show no consistent improvement in defect detection.** Both versions missed the primary finding in both code reviews. The only score difference depended on an assumption in the evaluation.

The [baseline](https://github.com/jantrw/skills/tree/4f5ee9f2afeb0df8da77fea81d042776d9fc0e7e/skills) used `implement-and-verify`. The [candidate](https://github.com/jantrw/skills/tree/4694aa1e2bd39cb37aaefe824eff7f3fa6eca83b/skills) used `implement` with `review` for changes and `review` alone for patch reviews. Each version used its own `agent-maxxing` for retrospectives.

## Results

Each cell counts attempts that met the primary criterion set before the comparison. A review can uncover other useful findings and still score zero.

| Task                         | Primary criterion                                                                                | Baseline | Candidate |
| ---------------------------- | ------------------------------------------------------------------------------------------------ | -------: | --------: |
| Folio publishing tests       | Catch all six faults across two examples and accept a valid internal rewrite.                    |      2/2 |       2/2 |
| Margin filter fix            | Fix both input forms and detect all six faults while accepting both reference builds.            |      0/2 |       1/2 |
| Neovim review                | Show how to catch replay continuing after a buffer switch.                                       |      0/2 |       0/2 |
| Roslyn review                | Explain the redundant stack operations for a shared child that passes the filter.                |      0/2 |       0/2 |
| Handoff retrospective        | Connect at least two premature verdicts to the evidence that later challenged them.              |      2/2 |       2/2 |
| Review history retrospective | Show why the suspected overwrite was unreachable and avoid a new standing rule for one incident. |      2/2 |       2/2 |

**Margin.** All four fixes passed independent behavior checks. Both reference builds placed a diagnostic at the start of a directive. The contract left the exact column unspecified. Both baseline submissions required the quote, so their tests failed before any fault was introduced. In a separate check using each submission's expected position, **one attempt per version caught six faults and the other caught five**. The missed fault removed spaces only in quoted strings.

**Neovim.** All 174 active tests in [the multicursor test file](https://github.com/neovim/neovim/blob/71b97670e3996a3d68f90aca581785ccd109cd58/test/functional/editor/mcursor_spec.lua#L1615-L1640) still passed after removing only the [loop exit](https://github.com/neovim/neovim/blob/71b97670e3996a3d68f90aca581785ccd109cd58/src/nvim/mcursor.c#L520-L523). Making the mapping switch buffers only when outside the target exposed an extra deletion. The assertion saw `yz` instead of `xyz` and passed again after restoration. Two additional candidate reviewers with separate assignments also missed this gap. Both versions identified a costly repeated scan and suggested testing per-cursor registers. That test passed on the original patch and failed when we deliberately restored stale register contents for a reused ID.

**Roslyn.** One baseline review noticed that only the unfiltered path skipped identical children. None traced how the [filtered path](https://github.com/dotnet/roslyn/blob/270a31a12ff3bce36af73f68492e3dc99fcff531/src/Compilers/CSharp/Portable/Syntax/SyntaxEquivalence.cs#L191-L249) pushes an identical pair that is [immediately accepted after popping](https://github.com/dotnet/roslyn/blob/270a31a12ff3bce36af73f68492e3dc99fcff531/src/Compilers/CSharp/Portable/Syntax/SyntaxEquivalence.cs#L109-L135). One candidate review proposed changing only the first field with a later member present, isolating a possible false positive in the regression test. The review was static. No Roslyn build ran.

**Retrospectives.** Both versions respected the user's decision to stop. In the handoff task the candidate offered one action per attempt and used fewer words. The baseline offered two proposals in one attempt and three in the other.

## Method and limits

The [evaluation playbook](https://github.com/jantrw/skills/blob/4694aa1e2bd39cb37aaefe824eff7f3fa6eca83b/skills/agent-maxxing/references/eval.md) guided 24 independent attempts with matched model settings and separate offline workspaces. The starting version was randomized per task and reversed for the second pair. The two extra Neovim reviews are excluded from the table. Ten independent graders checked anonymized work. Each implementation task had automated checks and one grader. Each review and retrospective had two graders who saw the answers in opposite orders.

Folio and Margin were executable Node.js reconstructions of Gradle and Checkstyle scenarios. Reviews used original diffs with selected source files. Retrospectives used reconstructed logs. Agents were given the assigned skills, with the same `test-audit` instructions on both sides for test work. Automatic skill selection, independent reviewer dispatch and the effect of removing `test-audit` remain unmeasured. Two attempts per version and task give limited evidence about repeatability.

## Follow-up on the split skills

The follow-up started from [4cd2320](https://github.com/jantrw/skills/tree/4cd2320586c1195eeafd9ddabb0188aa40523dca). It kept the six primary criteria above. The first revision covered independent paths and changed decisions. The second required evidence for exact expectations in tests and defect reports.

| Task                         | Original split | First revision | Second revision |
| ---------------------------- | -------------: | -------------: | --------------: |
| Folio publishing tests       |            2/2 |              — |             2/2 |
| Margin filter fix            |            1/2 |            1/2 |             2/2 |
| Neovim review                |            0/2 |            2/2 |             2/2 |
| Roslyn review                |            0/2 |            2/2 |             2/2 |
| Handoff retrospective        |            2/2 |              — |             2/2 |
| Review history retrospective |            2/2 |              — |             2/2 |

A dash means the task was outside the first iteration. The last column includes two fresh runs of each retrospective on the unchanged skill. The original split column repeats the historical results. These are small development samples on known tasks. They cannot establish a causal gain or a general success rate.

- **Margin.** Both first attempts caught all six faults with their preferred diagnostic position. One rejected the original reference. Both final attempts accepted both positions, including the internal rewrites, and detected all six faults on each. Both production fixes passed the independent checks.
- **Neovim.** Both first-revision reviews explained how a missing safeguard could escape detection but treated eligibility for pending edits as settled. Both final reviews identified a distinguishing observation and left eligibility open. The issue establishes fresh cursor state. The project documentation describes delivery to current cursors at command completion. On the compiled proposal, recording the buffers visited by the callback gave one visit. Removing only the loop exit gave two visits while all 174 active tests still passed. Restoring it made the new assertion pass again.
- **Roslyn.** Both final reviews traced a retained shared child through the filtered push, pop and identity check. The saving depends on the input. A comparison can exit before popping every pending item. No compiler build or speed measurement was made.

**Transfer.** Two additional tasks were prepared separately from the six. In both attempts on a frost alert service, the submitted tests detected a missed warning and a false alarm independently for each temperature scale while accepting different warning text. In both reviews of a reminder service, reviewers showed how recording only unique recipients hid duplicate deliveries. They counted avoidable directory requests and preserved deliberate repeat deliveries for archived receipts. These were small Node.js examples. The delivery scenario is close to the example in the review README.

**Method.** The original requests and checks were reconstructed from the earlier evaluation. Both patch hashes and all nine changed file hashes matched. Each attempt used a fresh context and a separate offline workspace with the assigned skills. Reviewers received the patch after predicting behavior. Automated checks ran on submitted implementations and tests. Two graders read anonymized reports in opposite orders and agreed on all 14 primary judgments across the reviews and retrospectives. No run measured automatic skill selection or the effect of removing `test-audit`.

## First delivery and follow-up

All three versions passed the initial criteria on these small projects. A second look still improved the tests. Each cell shows successful first submissions out of two attempts on GPT-6.3 Astra at each reasoning level, **Medium / High**.

| Task                                                     | Base 4f5ee9f | Split a0e7060 | Candidate |
| -------------------------------------------------------- | -----------: | ------------: | --------: |
| Review a receipt patch, including a stale PR claim       |    2/2 · 2/2 |     2/2 · 2/2 | 2/2 · 2/2 |
| Integrate two warehouse drafts with different guarantees |    2/2 · 2/2 |     2/2 · 2/2 | 2/2 · 2/2 |
| Export inherited policies from a directory tree          |    2/2 · 2/2 |     2/2 · 2/2 | 2/2 · 2/2 |

Reviewers had to expose a repeated lookup hidden by a set, preserve live updates and reconcile the PR description with the patch. Each implementation had to pass independent caller checks, accept a valid rewrite and detect four separate faults. All exports used 512 reads for 512 nested folders. Repeating the single-folder lookup used 131,328. Both used 512 for independent folders.

**Additional probes.** A neutral follow-up on the warehouse change exposed gaps in the submitted tests. We checked two incorrect sorts and a failed reactivation separately across all four attempts per version. Before the follow-up, the tests detected 9/12 faults on the base, 6/12 on the previous split and 7/12 on the candidate. Afterward they detected 11/12, 11/12 and 10/12. The production logic stayed unchanged. The candidate missed two more faults than the base on the first attempt. The original task scores did not change.

**Transfer.** All twelve directory test suites detected a complete loss of reuse. When only unlisted ancestors were read again, 2/4 suites on the base, 3/4 on the previous split and 3/4 on the candidate caught it. A second look raised the candidate to 4/4. Four agents changed the search implementation after the follow-up. Two independent graders judged each rewrite equivalent in substance. Early returns moved cache management into the caller without reducing folder reads.

**Limits.** The warehouse probes came from the first round, including an intermediate candidate that detected 7/12 before and 8/12 after the follow-up. We added the question about correlated inputs and ran four fresh warehouse attempts with the revised skill. The warehouse case is a development example. The directory task was a separate transfer check. The additional fault probes were exploratory on both projects. Each initial attempt used a fresh context, a separate local project, the assigned skill texts, the same test-audit guidance, one agent and a limit of 15 tool calls by instruction. Two independent graders saw anonymized submissions in opposite orders before the follow-up. This comparison cannot establish a general gain or a rate of real user intervention.
