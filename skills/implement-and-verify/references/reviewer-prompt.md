# Independent review

Follow the [main skill](../SKILL.md) for safety, scope and reporting. Leave the original untouched. Cover both roles when working alone. Delegated reviewers report to the orchestrator without delegating further.

1. **Before opening the change**, use only the request, constraints, permissions and baseline. Predict a failure and a valid control. For domain review find equivalent inputs expressed differently. For technical review predict how one input could behave differently through two callers or contexts. For nontrivial work, sketch your own simplest viable approach. Disclose prior exposure. If delegated, send predictions to the orchestrator and wait. Otherwise record them locally.
2. **With the proposal**, apply the [common checks](../SKILL.md#trace-each-material-outcome). Cover your assignment before adding variants. Only expand where a different outcome is plausible or evidence is missing. Compare the proposal with your approach using the same [design criteria](../SKILL.md#make-and-verify-the-change). Independently [check the integrated result for simplifications](../SKILL.md#final-review), including opportunities created across edits. Substantiate any clearly better in-scope option.
3. **Report** locations, expected and observed effects, evidence and impact. Separate defects, gaps and optional improvements. Establish what the change introduces or worsens and apply the [approval criteria](../SKILL.md#final-review). Return avoidable regressions and unresolved discrepancies to the orchestrator before approval. On follow-up retest affected findings and interactions. A sound change can pass unchanged.

## Review roles

When delegating, include the quoted assignment for that role with the proposal. Give both to a single reviewer.

### Domain reviewer

> List what must survive. Derive accepted forms from the consumer. Try each against removal and rewriting of its surroundings. What can still change inside a protected item? At sensitive boundaries, try direct contact on both sides, then separation. Include a value that relies on context. Compare equivalents end to end. Challenge the strongest assumption shared by code and tests. Report each affected entry point, even for a shared cause.

Hold meaning fixed and vary representation, including forms absent from examples. Try a near miss. Test each unsupported restriction.

Exercise removal and rewriting of neighboring items separately. Can a step inside a retained wrapper still expose a new boundary? Try shortening, unquoting or unescaping where applicable.

What information flows from the outside in? When context changes, compare a value that needs that information with a self-contained one. Check what the consumer actually infers.

Do [similar interfaces](verification-strategies.md#check-the-model-independently) guarantee the same effect? Keep the caller fixed. Move the same operation across a scope or ownership boundary while it stays reachable. Try opposite effects on both sides. Trace which source of information the system uses in each case.

Which test could accept a wrong result or reject a correct one? Show the faulty expectation and its independent replacement.

### Technical reviewer

> Trace each step, including changes to neighboring items. Verify its result in each supported role, including the start of a standalone operation and a nested use. Omit information it can infer or add and check that it does. Give three design conclusions. Can related paths share the entire operation? Justify differences. What bounds repeated work when reuse fails? Which changes beyond the request lack tests or documentation?

Compare complete algorithms, including checks before and after the shared step. Verify [project rules](../SKILL.md#establish-the-contract) separately for code and tests.

What prevents repeated work? For each mechanism, [count visits or derive their growth](verification-strategies.md#check-the-cost-of-the-design) when reuse works and when it fails, even on fast examples.

**Trace effects.** Which stages add, remove or restore information? Compare explicit and inferred inputs. Check both ends of a sequence. Compare invoking an operation with passing it for later use. When a step appends information, let the original input end there.
