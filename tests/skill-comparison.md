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

The [evaluation playbook](../skills/agent-maxxing/references/eval.md) guided 24 independent attempts with matched model settings and separate offline workspaces. The starting version was randomized per task and reversed for the second pair. The two extra Neovim reviews are excluded from the table. Ten independent graders checked anonymized work. Each implementation task had automated checks and one grader. Each review and retrospective had two graders who saw the answers in opposite orders.

Folio and Margin were executable Node.js reconstructions of Gradle and Checkstyle scenarios. Reviews used original diffs with selected source files. Retrospectives used reconstructed logs. Agents were given the assigned skills, with the same `test-audit` instructions on both sides for test work. Automatic skill selection, independent reviewer dispatch and the effect of removing `test-audit` remain unmeasured. Two attempts per version and task give limited evidence about repeatability.
