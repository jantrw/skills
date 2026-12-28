# Implement and verify

Use `implement-and-verify` to change software or review a proposed change against its requirements.

## Multi-agent architecture

Your original chat is the orchestrator and your only point of contact. It can implement the change itself or divide independent work among implementers. It integrates their work and owns the final review.

```mermaid
---
config:
  flowchart:
    rankSpacing: 28
    nodeSpacing: 58
    wrappingWidth: 290
---
flowchart TD
    accTitle: Final review of an implementation
    accDescr: Two fresh reviewers predict behavior before seeing the change. They check correctness and design independently. The orchestrator validates findings, coordinates fixes and rechecks, and reports back.
    U([Your request]) --> I("<b>Orchestrator and implementers</b><br/>Build, integrate and test")
    I --> B("<b>Two fresh reviewers</b><br/>Derive expectations independently<br/>from the request and baseline")
    B --> S("<b>After both respond</b><br/>Share the same change and tests")
    S --> C("<b>Correctness and tests</b><br/>Challenge shared assumptions")
    S --> D("<b>Code quality and design</b><br/>Compare simpler alternatives")
    C --> V("<b>Orchestrator</b><br/>Verify each finding")
    D --> V
    V -->|Fix needed| F("<b>Revise and retest</b><br/>Reviewer rechecks the fix")
    F --> V
    V -->|Ready| R(["Results and remaining gaps"])

    classDef lead fill:#17365D,stroke:#17365D,color:#fff
    classDef review fill:#E3F5F1,stroke:#208675,color:#103F39
    classDef action fill:#EBF2FC,stroke:#5980AF,color:#17365D
    classDef decision fill:#FFF2D8,stroke:#C08932,color:#533810
    class U,R lead
    class B,C,D review
    class I,S,F action
    class V decision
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

Before handing back the change, the agent checks whether the project's own tests would catch a plausible regression. For two equal payments, duplicating one and omitting the other preserves the total. The check on payment IDs must still fail.

The agent considers simpler designs and keeps a longer solution when it protects required behavior, makes the rule easier to understand or avoids costly work. It asks for a decision when the available evidence leaves a consequential choice open.

The agent checks which project instructions and analyzer settings apply to each changed file. A test directory, for example, may override a rule for production code. The agent also compares similar operations, including unchanged paths, and checks whether their contracts justify any differences.

Expect a short report on requirements, code quality, review independence, observed results and unresolved risks. The [workflow](SKILL.md) includes [verification strategies](references/verification-strategies.md) for complex changes and an [independent review prompt](references/reviewer-prompt.md).

## Attribution

See [sources and license](NOTICE.md) for the guidance adapted from Jesse Vincent and Matt Pocock.
