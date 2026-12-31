# Why did the agent miss a simpler design?

Stay read-only during review. Use the request, versions available at the time, recorded actions, stated rationale, reviews and observed results. Separate the engineering decision from the workflow that produced it.

## Reconstruct the choice

1. Locate the first decision that introduced the extra mechanism. What concrete requirement, existing facility or caller was visible then? Distinguish an alternative explicitly rejected from one with no record of consideration. A later patch shows what was possible. It cannot establish what the agent knew.
2. Name the smallest credible alternative. Describe the change to the actual data flow, what it removes and which guarantees it must retain. Check existing project idioms, open work, compatibility, realistic sizes and failure paths. A shorter diff, a green suite or a maintainer preference alone cannot establish equivalence.
3. Examine one mechanism at a time. If removing two together breaks a requirement, try retaining the guard while dropping the extra machinery. Identify a distinguishing input and the observable result for each choice. Use existing evidence now. Reserve edits and new experiments for authorized simulation.
4. Explain what is necessary, avoidable or unresolved. If a smaller implementation loses a guarantee, show the counterexample. If both work but scale differently, show the trade-off at the sizes the project encounters.

For example, queued work may follow a moved object but must never reach a replacement reusing its key. A key lookup alone loses that distinction. Compare retaining the original object with tracking generations separately. Check deletion actually happened, reuse the key before delivery, and exercise an ordinary move. A separate index might still earn its cost if repeated scans dominate. Measure updates and replacements separately.

## Correct the decision at its source

Give a concrete correction for the incident and decide independently whether a lasting change is warranted. For each plausible cause name a prediction that would distinguish it from the others.

| Evidence                                                   | Intervention to test                        | What would support it                                                      |
| ---------------------------------------------------------- | ------------------------------------------- | -------------------------------------------------------------------------- |
| The agent never reached an existing facility               | Repair the lookup at the point of choice    | It finds and reuses the facility on a different task                       |
| An active instruction encouraged a speculative requirement | Narrow or remove that clause                | Unneeded machinery disappears while requested extension points survive     |
| Both designs appeared green despite a lost guarantee       | Repair the check using an observable effect | Removing the guard fails for that reason and an equivalent solution passes |

State which explanation the evidence favors and what remains uncertain. Avoid attributing intent from a diff or adding a general rule after a single miss. Return the smallest supported remedies to [proposal review](analysis.md#evaluate-findings). In an approved [comparison](evals.md), vary one suspected cause at a time. Inspect whether the decision and the resulting work changed in both trials. A more persuasive explanation alone earns no improvement.
