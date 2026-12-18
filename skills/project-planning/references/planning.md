# From design to tasks

## Design around callers

Trace each approved outcome through the system. Give each module a responsibility and hide details its callers needn't know. Describe what callers supply, what they receive and what they must assume about timing, ordering and failures. Show which dependencies each path needs. Compare credible alternatives against the same requirements and explain your recommendation.

Choose checks that exercise the contract. Direct checks can establish local behavior. A substitute can provoke a failure but cannot prove a real integration works. Identify where to verify the actual boundary, including the absence of a remote dependency when offline use is required.

## Save the plan and tasks

Inspect intended paths and any existing `tasks/plan.md` and `tasks/todo.md` before writing. Revise the same plan in place when requested, preserving approved versions. Pause and ask before displacing unrelated work. Preserve open tracker items too.

For one small outcome, append distinct plan and tasks sections to the spec when that suffices. Keep them outside the approved requirements, with their own plan version and approval covering the tasks. For larger work default to `tasks/plan.md` and `tasks/todo.md`. Link them so the reviewed versions are clear. For an authorized external tracker, use one item per task and put an ordered index of links in the plan instead of duplicating the checklist. Project settings alone cannot authorize tracker access.

Make the plan a starting point for a new session. Point to approved versions, exclusions, contracts and delegated limits. Name the first outcome, prerequisites, verification method and triggers for stopping to ask. Distinguish checks found in the project from proposed checks and tests still to run.

Order small end-to-end outcomes by dependency. Address high-risk assumptions early. Include mitigations, open decisions and checkpoints where integrated behavior can be verified. Identify standing project checks separately from task-specific acceptance criteria.

Start each checklist item with a short, plain description of the outcome. Put the technical steps underneath. Trace each task to an approved requirement. Specify prerequisites, observable acceptance criteria and how to verify them. For each behavior, name a plausible failure and check that the procedure exposes it. Set up only prerequisites. Check that the test works alone and in any order, with fresh state. Exercise required sequences within one case. Verify critical intermediate states before later actions can hide a failure.

For example, for an approved offline lookup in under ten seconds, plan a check through the actual lookup interface. Start with saved inventory containing a known label and bin, disconnect the network, submit the label and check that the expected bin appears in less than ten seconds from submission. A wrong bin, an online-only lookup or a result at exactly ten seconds must fail. Stubbing the lookup to return the bin would conceal those failures.
