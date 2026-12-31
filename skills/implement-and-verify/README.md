# Implement and verify

Use `implement-and-verify` to change software or review a proposed change against its requirements.

## Multi-agent architecture

Your original chat is the orchestrator and your only point of contact. It can implement the change itself or divide independent work among implementers. It integrates their work, coordinates the final review and validates findings.

```mermaid
flowchart LR
    accTitle: Implementation and final review
    accDescr: You work with the orchestrator, who coordinates implementers and two independent reviewers. The domain reviewer checks accepted forms and test expectations. The technical reviewer checks uses, side effects and design.
    U[You] <--> O[Orchestrator]
    O <--> I[Implementers]
    O <--> C[Domain reviewer]
    O <--> Q[Technical reviewer]
```

Before dividing nontrivial work or editing, the orchestrator compares a local fix with a design based on the full workload and what each caller needs. Implementers own separate changes.

Before replacing a contributor’s solution, the orchestrator checks what the replacement fixes and what it could lose. For example, a rewrite may preserve the search results but repeat a lookup the contributor had eliminated. The orchestrator keeps the useful parts of each version and verifies the combined result.

For changes to behavior, shared logic or design, the orchestrator starts two fresh reviewers when delegation is allowed and available. They work from the request and baseline without seeing the implementation conversation. Each sketches an approach before seeing the change. One compares equivalent inputs and the other follows the same input through different callers or contexts. They then receive the same change with separate assignments and report independently.

- **Domain reviewer.** Which inputs does the contract allow? Could the code and tests share an incorrect assumption?
- **Technical reviewer.** Which decisions can be shared? What else does the operation affect? Are those changes intended, documented and tested?

The orchestrator checks for gaps. If a test prepares a file the job should create, the agent starts the job in a clean directory and verifies the file and its contents. Two failures count as one cause only if the same correction explains both. Material fixes get a focused recheck. A sound change can pass unchanged.

One available reviewer can cover both roles. For mechanical edits or when independent review is unavailable, the orchestrator checks both perspectives locally and tells you how the review was performed.

If a decision blocks work, the orchestrator asks you once and relays your answer to everyone affected. Independent work can continue while you decide.

## Example requests

Describe the outcome or symptom. Include a relevant specification or reproducer if available. The agent checks project sources, chooses how to implement the change and reviews its work before delivery. For a review, identify the change and its baseline.

> Fix the invoice export. Some customers see the same payment on two consecutive daily reports.

> Add saved filters to the order list. Each user should see only their own filters. Keep existing links to filtered lists working.

> Refactor the pricing rules shared by checkout and refunds. Preserve the totals and rounding behavior in both paths.

> Review the search optimization against the current release. Leave my checkout untouched. Check the claimed speedup and whether the same results appear in the same order.

> Update the import rules and the reconciliation report. You may delegate independent changes and reviews. Keep both teams on the same file format. Check a full import through reconciliation before handing it back.

## What gets verified

For the invoice export, the agent predicts payment IDs from the reporting policy. Reusing the exporter's date conversion could make the test repeat the bug. If exporting should refresh the data, the test starts with stale data and calls the export. Refreshing it during setup would hide a missing refresh.

Suppose the importer accepts local times and times with an explicit offset. Every example with an offset falls at noon. A faulty exporter that ignores offsets may still pass. The agent represents one instant near midnight both ways, choosing an offset that puts the displayed date on the other side of the reporting cutoff. It checks which report contains the payment, then moves the instant across the cutoff. The payment must appear exactly once, on the right day.

A voided transfer from yesterday is a poor test of whether today's report excludes voids. Its date alone would exclude it. The agent tries a voided transfer today alongside a valid one. Seeing the valid entry confirms that the job ran.

The same payment can be exported on its own or included in a batch. If correcting one payment regenerates the batch, the agent puts a second payment near the cutoff and verifies that the correction leaves its assignment intact. Scheduled reports are checked against their own cutoff rules.

A working export might scan all payments for each daily report. Can it assign each payment once? The agent checks that both designs handle different reporting cutoffs correctly, then measures both through the export for a full year and for a single day where a simple scan may win.

The pull request opens with the observed benefit. For example, the midnight export test might show that the previous version assigned 8 of 10 payments to the correct day and the proposed version assigned all 10. The agent names both versions and the test, shows any losses or gaps and checks that previously correct payments stayed correct. A higher total can hide a regression.

Suppose the search page loads details for every match, then hides most of them. Can the query apply the same filter before loading details? The agent checks result order and measures the interaction through the next keystroke with both broad and narrow filters. Reviewers withhold approval until material regressions are fixed or a necessary trade-off is justified. Unrelated existing defects stay separate.

Once the changes are combined, reviewers independently look for simpler ways to achieve the same result. A helper added for refunds, for example, may now cover an earlier change to checkout. If the orchestrator confirms the duplication, the implementer removes it and verifies both paths.

Expect a short report on requirements, code quality, review independence, observed results and unresolved risks. The [workflow](SKILL.md) includes [verification strategies](references/verification-strategies.md) for complex changes and an [independent review prompt](references/reviewer-prompt.md).

## Attribution

See [sources and license](NOTICE.md) for the guidance adapted from Jesse Vincent, Matt Pocock and Lauren Tan.
