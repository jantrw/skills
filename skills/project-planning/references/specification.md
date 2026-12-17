# Specification

Check existing specs and conventions first. Use the paths below by default. Keep one authoritative source per rule or contract and link to it. Keep deferred ideas outside current acceptance criteria.

For shipped behavior, preserve the original spec. Save a separate `SPEC-<change>.md` alongside it for each change. Link to current behavior, explain what changes and why, identify affected boundaries and include testable guarantees for what must stay the same. Apply the same approval steps.

## Choose the boundary

Start with one `SPEC.md`. A screen and its storage can deliver one outcome together. Split for independently verifiable outcomes, such as finding bins and receiving low-stock alerts.

For multiple capabilities, propose `spec/capability-map.md`. Give each module a stable kebab-case ID, responsibilities and direct dependencies. Derive build order from these dependencies. Resolve cycles by revisiting ownership before asking for approval.

Sharing an inventory feed alone need not make alerts depend on search. If both rely on a separately specified provider, specify that provider first. Define the shared contract there, including failure behavior. Consumers reference the contract and specify how they respond.

After map approval, save the map and use `spec/SPEC-<id>.md` for each module. Link each spec back to the map and its dependencies. Check affected consumers when a provider changes. Repeat phase 5 approval for each revision.

## Check the full agreed scope

State the purpose, users, scope, exclusions and open questions. For each critical case give the starting conditions, action and observable result. Cover every promised outcome, even those planned for later delivery. Use these prompts internally and include only relevant details.

- Who can do what, and who must be denied? Trace normal and interrupted flows, inputs, state changes, screens, messages, recovery, rules, exceptions and exclusions.
- Check data collection, storage, sharing and deletion, security and privacy, interfaces, failure modes, operating environment, migration and ongoing operation.
- Make quality and accessibility observable. Agree how to measure success, under what conditions and whether a boundary value passes. Propose a comparison or measurement if no threshold is known.
- Link applicable project constraints, checks, permission rules and sources. Separate required guarantees from choices left open to implementers. Record the bounds of explicit delegation.

## Before requesting approval of each saved version

1. From the user's actual answers and corrections, find each promise, limit and exclusion in the saved text and in an observable acceptance case. Check combinations of rules. Look for lost details and superseded answers.
2. In reverse, justify each rule, example and constraint by its origin. Cite the applicable source or briefly identify the confirmed need or delegated choice. Existing behavior alone cannot establish intent. Remove unsupported additions or ask.
3. Derive a fresh scenario from the original problem independently of the draft. Try a counterexample that could pass the written checks while violating the user's intent. For example, an unavailable message might appear while the previous bin remains visible. Ask if the expected result is unclear. Fix gaps and repeat the comparison before seeking approval.

## Keep approvals discoverable

Use existing revision records where available. Otherwise identify each draft by version and record explicit approval with its exact scope, version and date in the same artifact, outside the approved text. Apply this to maps, specs and plans separately. Never infer approval or include private exchanges or secrets. Preserve the approved version when revising. Distinguish the new draft from the earlier approval and flag affected dependencies for renewed approval.

If the approval or scope cannot be verified on resumption, ask.
