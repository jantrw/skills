# Implement and verify

Use `implement-and-verify` to change software or review a proposed change against its requirements.

## Multi-agent architecture

Your original chat is the orchestrator and your only point of contact. It handles small tasks directly. When delegation is allowed and available, it assigns work based on risk and what can run independently.

```mermaid
flowchart LR
    U[You] <--> O[Orchestrator]
    O <--> I[Implementers]
    O <--> D[Domain reviewers]
    O <--> T[Technical reviewers]
```

Implementers own separate changes. For nontrivial work, they compare feasible designs before editing. Independent reviewers first describe what they expect from the request and baseline and sketch their own approach. The orchestrator then shares the proposal. Domain reviewers check real usage against the requirements. Technical reviewers trace interactions, costs and failure paths. The orchestrator verifies the combined result.

Before replacing a contributor’s solution, the orchestrator checks what the replacement fixes and what it could lose. For example, a rewrite may preserve the search results but repeat a lookup the contributor had eliminated. The orchestrator keeps the useful parts of each version and verifies the combined result.

If a decision blocks work, the orchestrator asks you once and relays your answer to everyone affected. Independent work can continue while you decide.

## Example requests

Include the scope and any relevant specification or reproducer. For a review, identify the change and its baseline.

> Fix the invoice export. Customers in different time zones sometimes see the same payment on two consecutive daily reports. Start with the attached sample and preserve the monthly totals.

> Add saved filters to the order list. Each user should see only their own filters. Keep existing links to filtered lists working.

> Refactor the pricing rules shared by checkout and refunds. Preserve the totals and rounding behavior in both paths.

> Review the search optimization against the current release. Leave my checkout untouched. Check the claimed speedup and whether the same results appear in the same order.

> Update the import rules and the reconciliation report. You may delegate independent changes and reviews. Keep both teams on the same file format. Check a full import through reconciliation before handing it back.

## What gets verified

The agent checks which project instructions and analyzer settings apply to each changed file. A test directory, for example, may override a rule for production code. The agent also compares similar operations, including unchanged paths, and checks whether their contracts justify any differences.

Suppose the search page loads details for every match, then hides most of them. Can the query apply the same filter before loading details? The agent checks result order and measures the interaction through the next keystroke with both broad and narrow filters. Reviewers withhold approval until material regressions are fixed or a necessary trade-off is justified. Unrelated existing defects stay separate.

Once the changes are combined, implementers and reviewers independently look for simpler ways to achieve the same result. A helper added for refunds, for example, may now cover an earlier change to checkout. The agent checks both paths before removing duplicated logic.

Expect a short report on requirements, code quality, review independence, observed results and unresolved risks. The [workflow](SKILL.md) includes [verification strategies](references/verification-strategies.md) for complex changes and an [independent review prompt](references/reviewer-prompt.md).

## Attribution

See [sources and license](NOTICE.md) for the guidance adapted from Jesse Vincent and Matt Pocock.
