# Implement and verify

Use `implement-and-verify` to change software or review a proposed change against its requirements.

## Multi-agent architecture

Your original chat is the orchestrator and your only point of contact. It can implement the change itself or divide independent work among implementers. It integrates their work and owns the final review.

```mermaid
flowchart LR
    accTitle: Implementation and final review
    accDescr: You work with the orchestrator, who coordinates implementers and two independent reviewers. One checks correctness and tests. The other checks code quality and design.
    U[You] <--> O[Orchestrator]
    O <--> I[Implementers]
    O <--> C[Correctness reviewer]
    O <--> Q[Code quality reviewer]
```

For changes to behavior, shared logic or design, the orchestrator starts two fresh reviewers when delegation is allowed and available. They begin without the implementation conversation. Each records expectations and counterexamples before seeing the change. They then review independently.

- **Correctness and tests.** One reviewer checks what callers receive and tries to expose mistakes the code and tests could share.
- **Code quality and design.** The other looks for a simpler implementation and checks the tradeoffs for safety, readability and cost.

The orchestrator verifies the findings and keeps changes with a concrete benefit. After a material fix, the relevant reviewer rechecks the affected paths. A sound change can pass without edits.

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

In the invoice example, a test that uses the exporter's date conversion to select expected payments could repeat the same mistake. The agent uses the reporting policy to predict which payment IDs belong to each day, then checks the exported entries on both sides of the cutoff.

Suppose reports exclude voided payments and payments outside the reporting day. Tests cover a voided card payment today and a voided bank transfer yesterday. Both pass even if the exporter checks for voids only on cards. The agent tries a voided transfer today alongside a valid transfer of the same amount and checks the exported IDs.

The agent traces the shared decision to manual exports and scheduled reports. If a scheduled report should omit a payment, the agent checks that the valid transfer appears in that same report. A job that never ran could otherwise look correct.

The agent considers simpler designs and keeps a longer solution when it protects required behavior, makes the rule easier to understand or avoids costly work. It asks for a decision when the available evidence leaves a consequential choice open.

The agent checks which project instructions and analyzer settings apply to each changed file. A test directory, for example, may override a rule for production code. The agent also compares similar operations, including unchanged paths, and checks whether their contracts justify any differences.

Expect a short report on requirements, code quality, review independence, observed results and unresolved risks. The [workflow](SKILL.md) includes [verification strategies](references/verification-strategies.md) for complex changes and an [independent review prompt](references/reviewer-prompt.md).

## Attribution

See [sources and license](NOTICE.md) for the guidance adapted from Jesse Vincent and Matt Pocock.
