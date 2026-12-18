# Specification

Check existing specs and conventions first. Use the paths below by default. Keep one authoritative source per rule or contract and link to it. Keep deferred ideas outside current acceptance criteria.

Condense the draft as decisions evolve. Briefly ground each requirement in a confirmed need, a cited source or a delegated choice within its limits. Cite a shared source once for related rules. Omit transcripts and incidental image details. Preserve distinctions that affect behavior, open choices and essential evidence readers may lose access to.

Distinguish current behavior, approved targets and drafts. Cite evidence for what shipped. Never infer delivery from approval. For each change to shipped behavior, preserve the original spec and save a separate `SPEC-<change>.md` alongside it. Link to the current rules it would replace. Explain what changes and why, identify affected boundaries and give testable guarantees for what stays the same. Apply the same approval steps. Link the applicable versions and active changes from the README.

## Choose the boundary

Start with one `SPEC.md`. Keep variants of one outcome together even when separately testable. Split independent capabilities such as search and alerts when delivery, maintenance, ownership or dependencies warrant separate specs.

Only for a split, propose `spec/capability-map.md` in phase 5. Keep decisions together in the working draft until map approval. Give each module a stable kebab-case ID, responsibilities and direct dependencies. Derive build order from these dependencies. Resolve cycles by revisiting ownership before asking for approval.

Sharing an inventory feed alone need not make alerts depend on search. If both rely on a separately specified provider, specify that provider first. Define the shared contract there, including failure behavior. Consumers reference the contract and specify how they respond.

After map approval, save the map. As each module comes up in build order, move its decisions into `spec/SPEC-<id>.md` and replace them in the draft with a link. Link each spec back to the map and its dependencies. Check affected consumers when a provider changes. Repeat phase 5 approval for each revision.

## Describe each spec

State the purpose, users, scope, exclusions and open questions. For each critical case give the starting conditions, action and observable result. With a map, limit each spec and its checks to its assigned outcomes, dependencies and linked shared contracts. Use these prompts internally and include only relevant details.

- Who can do what, and who must be denied? Trace normal and interrupted flows, inputs, state changes, screens, messages, recovery, rules, exceptions and exclusions.
- Check data collection, storage, sharing and deletion, security and privacy, interfaces, failure modes, operating environment, migration and ongoing operation.
- Make quality and accessibility observable. Agree how to measure success, under what conditions and whether a boundary value passes. Propose a comparison or measurement if no threshold is known.
- Link applicable project constraints, checks, permission rules and sources. Separate required guarantees from choices left open to implementers. Record the bounds of explicit delegation.

## Before requesting approval of each saved version

1. From the user's actual answers and corrections, find each applicable promise, limit and exclusion in the saved spec or a linked contract. Check each against an observable acceptance case. Include promised later deliveries and combinations of rules. Look for lost details and superseded answers.
2. In reverse, trace each rule, example and constraint to its origin. Existing behavior alone cannot establish intent. Remove unsupported additions or ask.
3. Derive a fresh scenario from the original problem independently of the draft. Try a counterexample that could pass the written checks while violating the user's intent. For example, an unavailable message might appear while the previous bin remains visible. Ask if the expected result is unclear. Fix gaps and repeat the comparison before seeking approval.

## Check the full agreed scope before phase 6

Compare the approved specs and any map together against the user's answers and corrections. Look for missing outcomes, including any the map overlooked. Fix gaps or conflicts at the source, then recheck and obtain approval for each affected version.

## Keep approvals discoverable

Use existing revision records where available. Otherwise identify each draft by version and record explicit approval with its exact scope, version and date in the same artifact, outside the approved text. Apply this to maps, specs and plans separately. Never infer approval or include private exchanges or secrets.

Preserve the approved version. Link the new draft to the approved target it would replace, even if unshipped. Flag affected dependencies for renewed approval. Once the replacement takes effect, mark the affected scope as superseded and link to its successor in the earlier version's revision record, outside the approved text.

If the approval or scope cannot be verified, ask.
