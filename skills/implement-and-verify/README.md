# Implement and verify

Use `implement-and-verify` to change software or check a proposed change. Give the agent the request, any relevant specification or reproducer and the boundaries of the work. For a review, identify the change and its baseline.

## Example requests

> Fix the invoice export. Customers in different time zones sometimes see the same payment on two consecutive daily reports. Start with the attached sample and preserve the monthly totals.

> Add saved filters to the order list. Each user should see only their own filters. Keep existing links to filtered lists working.

> Refactor the pricing rules shared by checkout and refunds. Preserve the totals and rounding behavior in both paths.

> Review the search optimization against the current release. Leave my checkout untouched. Check the claimed speedup and whether the same results appear in the same order.

> Have an independent reviewer challenge the assumptions behind the new import rules. Give them the original requirements and both versions. Ask them to report what they could reproduce and what remains uncertain.

Expect a short report on requirements, code quality, observed results and unresolved risks. The [workflow](SKILL.md) includes [verification strategies](references/verification-strategies.md) for complex changes and an [independent review prompt](references/reviewer-prompt.md).

## Attribution

See [sources and license](NOTICE.md) for the guidance adapted from Jesse Vincent and Matt Pocock.
