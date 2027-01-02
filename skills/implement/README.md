# Implement

Use `implement` for a bug fix, feature, refactor or regression test. Install it together with [review](../review/README.md) using the AI Toolkit plugin or the CLI.

```sh
npx skills@latest add jantrw/skills --skill implement review
```

## Example requests

> Fix the invoice export. Some customers see the same payment on two consecutive daily reports.

> Refactor the pricing rules shared by checkout and refunds. Preserve totals and rounding in both paths.

> Update the import and reconciliation jobs. You may delegate independent changes and reviews. Keep both jobs on the same file format.

## What to expect

For the invoice export, the agent works out the expected day from the reporting policy. Reusing the exporter's date conversion could repeat its bug. If two importers parse timestamps independently, the agent tries a payment just before and just after the cutoff through each. Each report must place the payment exactly once on the right day. If row order is unspecified, a different order should still pass.

If exporting should refresh stale data, the test starts with stale data and invokes only the export. A manual refresh during setup would hide the missing behavior. The agent checks that disabling the relevant fix makes the test fail for the predicted reason. If posting and settlement always happen on the same day in the examples, it tries a payment where those dates differ.

The original agent owns integration and user questions. For larger tasks it can divide independent work among implementers when allowed. If one contribution fixes the cutoff and another catches duplicate payments, the agent checks that the combined tests still detect each failure separately.

The final review uses the matching `review` skill. For changes to behavior, tests, design or a large document, fresh reviewers work independently when available and authorized. More reviewers can cover separate risks. The original agent checks small editorial edits itself and explains any limits on independent review.

## What counts as done

The first handoff should need no material correction from you. If the billing calendar already handles the cutoff and time zone for both payments and refunds, the agent uses it and removes the duplicate calculation. If refunds follow a different calendar, it preserves that exception. The agent verifies the final result and flags any remaining mismatch with the PR description. A genuine policy choice still belongs to you.

The [workflow](SKILL.md#definition-of-done) ends with the change, the checks that ran and any unresolved risk. Both skills include their own test guidance. An optional `test-audit` installation is used only when requested or required by your instructions.

See [sources and license](NOTICE.md).
