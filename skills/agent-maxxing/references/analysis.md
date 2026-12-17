# Analysis and proposals

## Trace the session

Compare the request, decisions, actions and results. Look for the first point where a different choice could have improved the outcome. Follow relevant leads only. Use these perspectives to find gaps, without producing a checklist of empty findings.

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

Group incidents by cause. Account for each matching retrospective finding and remedy, including unsupported claims and cases that warrant no persistent change.

1. Cite session events, logs or files. Separate symptoms, verified causes, hypotheses and open questions. Classify by cause independently of the report. Leave it undetermined if necessary.
2. Assess impact, recurrence conditions and why existing safeguards would miss another case. Defer a persistent change for isolated incidents without a reusable remedy.
3. Keep or refine a supported remedy if it covers that class of failures within project constraints at the smallest applicable scope. Correct or consolidate existing rules and checks at their source.
4. If a remedy is absent, infeasible, too broad or leaves a material gap, explain why and develop one. Check relevant project capabilities and consult current primary documentation when tool behavior matters. Prefer, in order of suitability:
   1. Repair or reuse the mechanism at the cause.
   2. Add a deterministic safeguard using existing tests, lint, hooks, CI, sandboxing, or equivalent controls.
   3. Improve a tool workflow or add a reusable script when existing tools lack the needed behavior.
   4. Adjust a skill.
   5. Adjust project documentation.
   6. Adjust `AGENTS.md` or equivalent always-loaded context only when the other remedies cannot cover the need. Check first whether removing or correcting an existing rule solves the problem.

Weigh coverage, effort, maintenance, and effects on other workflows. Prefer existing components and one source of truth. Compare trade-offs when a materially different alternative is viable. If the cause or remedy cannot be substantiated, propose deferring the change or gathering specific evidence.

Before recommending a persistent change, explain how it would prevent or detect both the observed failure and a plausible second case with different incident details but the same cause. Give an observable verification signal for each case. Use one check if it covers both. Revise or defer a remedy that fails this comparison.

Order findings by recurrence risk, impact, and expected benefit. Number them consecutively as `1`, `2`, `3`, and so on. Use those plain numbers in headings, tables, and follow-ups, and keep them stable through revision, approval, simulation, and reporting. Give each recommendation and alternative a distinct description so the human can select it. Specify enough scope for approval, including affected files or components, changes to behavior, and any needed workspace setup. Exclude commits, pushes and production changes from proposal approval.

## Proposal format

**1. Short description**

- **Observation** — What happened.
- **Cause** — Why it happened, classification, and recurrence risk.
- **Evidence** — Files, logs or session events, impact and gaps.
- **Recommended solution** — The remedy in plain language. Explain any material change to a prior proposal or why the finding should be deferred.
- **Alternative** — A viable alternative and its trade-offs, when applicable.
- **Technical implementation** — Affected components, behavior, and scope.
- **Persistence** — Explain why the remedy will keep working in future sessions, if applicable.
- **Verification** — The behavior and checks that would demonstrate effectiveness.
- **Effort and risks** — Cost, side effects, and maintenance.

End with the decision table. Use one row per finding, including any recommendation to defer.

| No. | Finding | Recommended solution | Effort | Risk | Decision |
| --- | ------- | -------------------- | ------ | ---- | -------- |
| 1   | …       | …                    | …      | …    | Pending  |

Ask for a decision on each proposal. If the user selects an alternative whose scope is underspecified, spell it out and ask for approval.
