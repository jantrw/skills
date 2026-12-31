# Analysis and proposals

## Trace each session

Compare the request, decisions, actions and results. Count shared events once across sources and sessions. Trace each failure to the first point where a different choice could have improved the outcome, using only what was known and authorized then. Use these perspectives to find gaps, without producing a checklist of empty findings.

- **Task Understanding** — Compare the outcome with intent and acceptance criteria. Look for missed constraints, scope creep and clarifications the available evidence already answered.
- **Navigation** and **Information Access** — Trace long searches to missing pointers, hidden dependencies, inaccessible docs, logs or interfaces. Check existing sources before proposing new ones.
- **Environment Readiness** — Distinguish access denials from missing dependencies, version or setup errors, broken tools and runtime defects. After a denial, unchanged attempts with the same error and no new evidence are waste. Cite the attempts and where to stop. Prefer an authorized alternative or request only the required permission. Respect sandbox and approval boundaries. A retry after an approved access change tests new conditions.
- **Tool Economy** and **No-Ops** — Check tool choice, parameters, oversized results, repeated searches and reads of unchanged files. Identify calls, actions, skills or instructions that served no decision or safeguard.
- **Context Efficiency** and **Steering Instructions** — Trace irrelevant loads, duplicated context or lost decisions after compaction. Check relevant system prompts, `AGENTS.md` and skill guidance for obsolete, conflicting or excessive rules.
- **Time Efficiency** and **Orchestration Efficiency** — Check avoidable waits, polling, serial independent work and delegation that duplicated effort or cost more than it saved.
- **Reasoning Efficiency** and **Model Efficiency** — Look for observable loops, retries without new information, missing stop conditions and overengineering. Assess model choice, effort and resource use only where recorded and comparable.
- **Automated Checks** and **Test Efficiency** — Inspect relevant lint, type and test commands, hooks and CI wiring. Did a check exist but silently fail to run? Look for redundant builds or suites, irrelevant tests and missed coverage. Preserve required verification and justified reruns after changes.
- **Coding Standards** and **Review Efficiency** — Look for ignored conventions, brittle workarounds, missing or conflicting standards, unnecessary rules, duplicate reviews, avoidable iterations, false positives and missed defects.

Use [metrics](metrics.md) only where the data can clarify impact, priority or verification. Distinguish measurements from estimates and identify missing evidence.

When a simpler design appears to have been overlooked, [trace the design decision](design.md) before attributing the outcome to an instruction or proposing a fix.

## Evaluate findings

Account for each matching retrospective finding and remedy, including unsupported claims and cases that warrant no persistent change.

1. Cite primary evidence for the condition that caused each failure. Test competing explanations against the record. Recommend reducing repeated work only when recorded outcomes show which step could be skipped without losing progress, new evidence or a required check. If outcomes or necessary context are missing, withhold the change and identify the gap. Separate symptoms, verified causes, hypotheses and open questions. Leave the cause undetermined if necessary.
2. Group incidents across tools, tasks and sessions only when the evidence shows how one concrete change to a shared mechanism or decision point would have changed each outcome. A shared principle or similar symptom alone leaves the causal link unconfirmed. Keep evidence for each incident and make at most one proposal per group. Retain distinct material causes even if confined to one workflow. Account briefly for any material incidents left out.
3. Check current authorized sources. Distinguish past proposals, one-time actions and active safeguards. Report which cases worked in simulation or in the project and which remain unverified. Compare recurrence risk and impact with leaving things as they are. Recommend a lasting change only for a demonstrated gap worth addressing. An isolated mistake alone establishes no recurring need. A credible safety risk can justify action on first exposure.
4. Trace what reached the decision point and why it failed. Check project capabilities and current primary documentation when tool behavior matters. Reuse or repair the mechanism at the cause. Prefer existing automation or a deterministic safeguard when it can reliably prevent or detect the failure at reasonable cost. Before adding guidance, check whether removing, correcting or consolidating rules or making an existing skill easier to find would suffice.
5. Choose the narrowest reliable remedy. Keep task details in one source loaded on demand. Check that it reaches each affected path before the decision. Compare the total cost across workflows, including always-loaded instructions and descriptions, pointers, material actually read on demand, complexity and upkeep. Expand scope or add guidance only to cover a case a simpler remedy would miss. Adding global instructions requires a demonstrated cross-project need that narrower remedies cannot cover.

Order findings by recurrence risk, impact and benefit. Use consecutive numbers from `1` consistently through revision, approval, simulation and reporting. Specify affected files, behavior and workspace setup. Exclude commits, pushes and production changes from approval.

For several remedies to one cause, use one proposal with named alternatives and an unchanged baseline. Account for each option the user raised. Distinguish plausible experiments from options already ruled out by evidence. Explain trade-offs and what would change your recommendation. Offer comparison only as a decision alongside approval of a specific fix.

## Verification cases

For each persistent proposal, specify observable outcomes covering all three expectations. Revise or defer the remedy if it cannot meet them.

- The original failure and how the remedy prevents or detects it.
- A different case with the same cause that the remedy must also cover. Prefer an independent recorded example in scope.
- A similar case where the remedy could overreach. Preserve legitimate behavior, including the limits of an explicit request.

For each behavior, identify plausible incorrect implementations that could pass the proposed checks. Choose the smallest set of cases that distinguishes them from the required behavior while covering all three expectations. Prefer adapting existing cases to adding new ones.

Label hypothetical cases. In simulation and project verification, exercise the mechanism on the latest relevant state without doing its work for it. Use one check if it covers multiple cases. Record each observed outcome. A pass requires evidence that every case met its expected outcome and no regressions were found.

## Proposal format

**1. Short description**

- **Observation** — What happened.
- **Cause** — Why it happened, classification, and recurrence risk.
- **Evidence** — Distinguish observed behavior from requirements. Cite sources, impact and gaps.
- **Recommended solution** — The remedy in plain language. Identify the gap left by a simpler option and explain any material change to a prior proposal.
- **Technical implementation** — Affected components, behavior, and scope.
- **Persistence** — What is already in place and what would carry over to future sessions.
- **Verification** — Existing evidence and checks for the expected outcomes above.
- **Effort and risks** — Cost, side effects, and maintenance.

Report resolved issues, evidence gaps and findings that warrant no change outside the decision table. Include one row per proposed action.

| No. | Finding | Recommended solution | Effort | Risk | Decision |
| --- | ------- | -------------------- | ------ | ---- | -------- |
| 1   | …       | …                    | …      | …    | Pending  |

Ask for a decision on each proposal. If the user selects an alternative whose scope is underspecified, spell it out and ask for approval.
