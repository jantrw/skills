# Specification

Check existing specs and project conventions first. Use the paths below by default. Avoid competing specs for the same work. Record deferred ideas outside the current scope.

For a change to shipped behavior, leave the original intact. Save a separate `SPEC-<change>.md` alongside it for each change. Link to the current behavior, explain the proposed change and why, identify changed boundaries and include testable guarantees for what must stay the same. Apply the same approval steps.

## Choose the boundary

Start with one `SPEC.md`. A screen and its storage can deliver one outcome together. Split when users could get separate, independently verifiable outcomes, such as finding bins and receiving low-stock alerts.

For multiple capabilities, propose `spec/capability-map.md`. Give each module a stable kebab-case ID, its responsibilities and direct dependencies. Derive build order from these dependencies. Resolve cycles by revisiting boundaries or ownership before asking for approval.

Sharing an inventory feed alone need not make alerts depend on search. If both rely on a separately specified inventory provider, specify that provider first. Define the shared contract there, including failure behavior. Consumers reference the contract and specify how they respond.

After map approval, save the map and use `spec/SPEC-<id>.md` for each module. Link each spec back to the map and its dependencies. Check affected consumers whenever a provider changes. Repeat phase 5 approval for each revision.

## Make the outcome verifiable

Resolve assumptions that change the requirements with the user. For each version, capture purpose, users, scope, exclusions, agreed terms, rules, edge cases, measurable success criteria and open questions. State the starting conditions, action and observable outcome for critical cases. Specify how to measure limits and which side of a boundary counts as success.

Include relevant project constraints on stack, layout, style, commands, testing and what agents must always do, ask about or never do. Cite existing evidence and flag unknowns. Avoid inventing defaults or prescribing an implementation.
