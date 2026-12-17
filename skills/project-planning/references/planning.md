# From design to tasks

## Design around callers

Trace each approved outcome through the system. Give each module a responsibility and hide details its callers needn't know. Describe what callers supply, what they receive and what they must assume about timing, ordering and failures. Show which dependencies each path needs. Compare credible alternatives against the same requirements and explain your recommendation.

Choose checks that exercise the contract. Direct checks can establish local behavior. A substitute can provoke a failure but cannot prove a real integration works. Identify where to verify the actual boundary, including the absence of a remote dependency when offline use is required.

## Save the plan and tasks

Before writing, inspect both `tasks/plan.md` and `tasks/todo.md` for unfinished work. Revise the same plan in place when requested. Pause and ask before displacing unrelated work. Preserve open tracker items too.

Save the plan to `tasks/plan.md` and the checklist to `tasks/todo.md` by default. If the user authorizes an external tracker, use one item per task and put an ordered index of links in the plan instead of duplicating the checklist. Project settings alone cannot authorize tracker access.

Order small end-to-end outcomes by dependency. Address high-risk assumptions early. Include mitigations, open decisions and checkpoints where integrated behavior can be verified. Identify standing project checks separately from task-specific acceptance criteria.

Trace each task to an approved requirement. Specify prerequisites, observable acceptance criteria and how to verify them. Name a plausible failure and check that the proposed procedure would expose it without supplying the behavior under test.

For example, for an approved offline lookup in under ten seconds, plan a check through the actual lookup interface. Start with saved inventory containing a known label and bin, disconnect the network, submit the label and check that the expected bin appears in less than ten seconds from submission. A wrong bin, an online-only lookup or a result at exactly ten seconds must fail. Stubbing the lookup to return the bin would conceal those failures.
