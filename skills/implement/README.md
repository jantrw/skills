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

If exporting should refresh stale data, the test starts with stale data and invokes only the export. A manual refresh during setup would hide the missing behavior. The agent checks that disabling the relevant fix makes the test fail for the predicted reason.

The original agent owns integration and user questions. For larger tasks it can divide independent work among implementers when allowed. Before replacing a contribution it compares the guarantees and costs of both versions. An apparently simpler search might restore a lookup on every keystroke.

The final review uses the matching `review` skill. For changes to behavior, tests, design or a large document, fresh reviewers work independently when available and authorized. More reviewers can cover separate risks. The original agent checks small editorial edits itself and explains any limits on independent review.

## What counts as done

The first handoff should need no material correction from you. If an existing billing calendar already handles the cutoff and time zone, the agent should try it before shipping a second calculation. If refunds follow a different calendar, sharing the rule could drop a valid exception. The agent checks both cases, fixes confirmed issues and verifies the final result before handing it back. A genuine policy choice still belongs to you.

The [workflow](SKILL.md#definition-of-done) ends with the change, the checks that ran and any unresolved risk. Both skills include their own test guidance. An optional `test-audit` installation is used only when requested or required by your instructions.

See [sources and license](NOTICE.md).
