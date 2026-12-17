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
- **Coding Standards** and **Review Efficiency** — Look for ignored conventions, brittle workarounds, missing or conflicting standards, unnecessary rules, duplicate reviews, avoidable iterations, false positives and missed defects. Automate mechanical checks where feasible and reserve judgment calls for review.

Use [metrics](metrics.md) only where the data can clarify impact, priority or verification. Distinguish measurements from estimates and identify missing evidence.

## Evaluate findings

Account for each matching retrospective finding and remedy, including unsupported claims and cases that warrant no persistent change.

1. Cite primary evidence for the condition that caused each failure. Test competing explanations against the record. Recommend reducing repeated work only when recorded outcomes show which step could be skipped without losing progress, new evidence or a required check. If outcomes or necessary context are missing, withhold the change and identify the gap. Separate symptoms, verified causes, hypotheses and open questions. Leave the cause undetermined if necessary.
2. Group incidents across tools, tasks and sessions only when the evidence shows how one concrete change to a shared mechanism or decision point would have changed each outcome. A shared principle or similar symptom alone leaves the causal link unconfirmed. Keep evidence for each incident and make at most one proposal per group. Retain distinct material causes even if confined to one workflow. Account briefly for any material incidents left out.
3. Before proposing work, check current authorized sources for existing remedies. Distinguish a proposal, a one-time action and a safeguard still in place. Report which cases demonstrate effectiveness in simulation or in the project and which remain unverified. Recommend only work needed to close a remaining gap. Defer a persistent change for isolated incidents without a reusable remedy.
4. Assess impact, recurrence conditions and why existing safeguards would miss another case. Keep, refine or develop a remedy at the smallest scope that covers the cause. Check relevant project capabilities and consult current primary documentation when tool behavior matters. Prefer, in order of suitability:
   1. Repair or reuse the mechanism at the cause. Correct or consolidate existing rules and checks at their source.
   2. Add a deterministic safeguard using existing tests, lint, hooks, CI, sandboxing, or equivalent controls.
   3. Improve a tool workflow or add a reusable script when existing tools lack the needed behavior.
   4. Adjust a skill.
   5. Adjust project documentation.
   6. Adjust `AGENTS.md` or equivalent always-loaded context only when the other remedies cannot cover the need. Check first whether removing or correcting an existing rule solves the problem.

Weigh coverage, effort, maintenance, and effects on other workflows. Prefer existing components and one source of truth. Compare trade-offs when a materially different alternative is viable. If the cause or remedy cannot be substantiated, propose deferring the change or gathering specific evidence.

Order findings by recurrence risk, impact, and expected benefit. Number them consecutively as `1`, `2`, `3`, and so on. Use those plain numbers in headings, tables, and follow-ups, and keep them stable through revision, approval, simulation, and reporting. Give each recommendation and alternative a distinct description so the human can select it. Specify enough scope for approval, including affected files or components, changes to behavior, and any needed workspace setup. Exclude commits, pushes and production changes from proposal approval.

## Verification cases

For each persistent proposal, specify observable outcomes covering all three expectations. Revise or defer the remedy if it cannot meet them.

- The original failure and how the remedy prevents or detects it.
- A different case with the same cause that the remedy must also cover. Prefer an independent recorded example in scope.
- A similar case where legitimate behavior must continue.

For each behavior, identify plausible incorrect implementations that could pass the proposed checks. Choose the smallest set of cases that distinguishes them from the required behavior while covering all three expectations. Prefer adapting existing cases to adding new ones.

Label hypothetical cases. In simulation and project verification, exercise the mechanism on the latest relevant state without doing its work for it. Use one check if it covers multiple cases. Record each observed outcome. A pass requires evidence that every case met its expected outcome and no regressions were found.

## Proposal format

**1. Short description**

- **Observation** — What happened.
- **Cause** — Why it happened, classification, and recurrence risk.
- **Evidence** — Files, logs or session events, impact and gaps.
- **Recommended solution** — The remedy in plain language. Explain any material change to a prior proposal or why the finding should be deferred.
- **Alternative** — A viable alternative and its trade-offs, when applicable.
- **Technical implementation** — Affected components, behavior, and scope.
- **Persistence** — What is already in place and what would carry over to future sessions.
- **Verification** — Existing evidence and checks for the expected outcomes above.
- **Effort and risks** — Cost, side effects, and maintenance.

Report resolved issues and unchanged safeguards as evidence outside the decision table without asking for approval. End with one row per proposal, including recommendations to defer unresolved work.

| No. | Finding | Recommended solution | Effort | Risk | Decision |
| --- | ------- | -------------------- | ------ | ---- | -------- |
| 1   | …       | …                    | …      | …    | Pending  |

Ask for a decision on each proposal. If the user selects an alternative whose scope is underspecified, spell it out and ask for approval.
