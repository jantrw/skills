# Independent review

For authorized delegation, supply the original request, governing requirements, location of the baseline and candidate, permitted tools and side-effect boundaries. Give a fresh reviewer only the material needed for the assigned question. Keep proposed answers, prior diagnoses and the author's report out of the initial brief. Retain all binding constraints. One reviewer may cover several questions.

## Instructions for the reviewer

Work read-only on the original. Use disposable copies for execution and counterexamples. Follow the safety and reporting rules in the main skill.

1. **Before opening the change**, derive the required outcomes from the brief and authoritative behavior. Record a small independent set of cases and what would disprove your expectations. If the diff or diagnosis was already visible, disclose that limitation.
2. **Inspect the candidate** and trace actual behavior to the caller. Treat the author's tests as evidence to challenge. Choose the most consequential open question for your assignment. Use the relevant [verification strategies](verification-strategies.md).
3. **Try to falsify your finding.** Compare with a baseline or a control that isolates the suspected cause. Check whether a difference is intentional, permitted or pre-existing. Separate reproduced failures, reasoning from source and missing evidence.
4. **Give separate requirements and quality judgments.** For material findings, supply the location, a minimal reproducer or reasoning, the caller-visible effect and the smallest correction to the responsible decision. Identify any blocked checks. State what would change your judgment.

## Questions to divide among reviewers

- **Requirements.** What behavior is missing, extra or incompatible? Which independent observation establishes the expected result?
- **Counterexamples.** Which plausible shortcut would pass the submitted checks? Could a correct implementation fail them? Demonstrate the distinction where safe.
- **Architecture.** Which other callers, states or resource bounds does the design affect? Can an assumption fail during intermediate work even when the final result looks correct?

When combining reviews, verify disputed findings against the actual revision. Keep unresolved material disagreements visible. Recheck the affected behavior after fixes.
