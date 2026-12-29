# project-planning

`project-planning` guides a coding agent from a software project idea to an approved specification, an architecture design, and an implementation plan with testable tasks.

## When to use it

Use it when you want a detailed, reviewable plan or when the stakes warrant several rounds of clarification before implementation. Examples include important client projects, business-critical company projects, and projects submitted for an exam or assessment.

## Quick start

If you already installed AI Toolkit, skip this command. Otherwise, use Node.js 22.20 or later, `npx` and Git. Select your agent when prompted.

```sh
npx skills@latest add jantrw/skills --skill project-planning -g
```

Open your project and choose `project-planning` from your agent's skill picker. For a standalone installation, use `/project-planning` in Claude Code or `$project-planning` in Codex. For a plugin installation, select the skill under AI Toolkit. Include your idea and any useful context. The skill asks for your idea first if you haven't already described it in the conversation.

```text
Plan an offline inventory search for workshop staff. They should find a bin
by label in under ten seconds. Use a local copy of the inventory. No edits in v1.
```

Expect questions about real searches. You can answer in your own words, ask for a sketch, correct an answer or say you're unsure.

## Workflow

The agent can complete all nine phases using the bundled guides and your local project files. It names each phase as it starts and moves on automatically when it finishes.

You can revisit earlier answers at any time. During phase 6 (Design the architecture), you might say “I forgot to mention that staff also search by part number.” The agent returns to phase 2 (Shape the idea) and asks whether the first version should support both searches. It checks what changes and asks you to approve any revised specifications before resuming the design.

![Nine planning phases from clarifying intent to reviewing the implementation plan](workflow.drawio.png)

### From idea to brief

If it's unclear who needs the project, why they need it or what success looks like, the agent asks one question at a time until you confirm the goal. You can read the whole goal where you answer, even if you see only the selection prompt.

> ## Phase 1.2 – Project goal
>
> Warehouse staff should be able to find a bin by its label in under ten seconds, even offline.
>
> **Does this match your goal?**
>
> A. Yes, that covers it.
>
> B. I want to change something.

In phase 2, you settle the approach and what belongs in the first release. Suppose staff need to find bins and you mention that bins often move. Should staff also be able to report a move? If you're unsure, the agent explores the trade-off with you. Once you settle the scope, the agent starts phase 3. If the walkthrough reveals a new decision about scope, the agent revisits phase 2. After exploring options, you can ask to save a separate brief. Planning continues without waiting for a storage decision.

From the first decision in phase 1 or 2, the agent quietly updates a draft specification before asking the next question. It notes why each requirement applies. For example, staff need a result in under ten seconds, but when does timing start? If you say “when staff submit a label,” the agent updates the draft that turn.

The agent clarifies terms when they affect a choice. A glossary example might distinguish a bin (B4) from a label (A9). The spec says what searching for A9 should return. If you propose changing “bin” to mean an entire shelf in v2, v1 keeps its meaning. If you reject the change, the agent checks that no v2 rules or examples rely on it.

With a complete brief, the agent checks available project evidence and skips questions you've already answered. If labels `04` and `4` identify different bins, the agent keeps them distinct. In phase 3, it asks what happened the last time you looked for a bin, even if you searched by hand. If you've already described that search, the agent builds on it. If a bin had moved and you confirm that avoiding a wasted trip matters most, you might see a recap followed by the next question.

> ## Phase 3.1 – Search priority ✓
>
> Staff would rather get no directions than walk to the wrong aisle.
>
> ## Phase 3.2 – Outdated locations
>
> Hiding the last known location can leave staff without directions. I recommend it to avoid wasted trips.
>
> **What should staff see when the location may be out of date?**
>
> A. A warning with no location
>
> B. A warning with the last known location

When available, selectable controls show the same options in the same order. The agent gives its recommendation once and waits for your answer. Select an option, type a letter or use your own words. If you ask for clarification, the agent answers and offers the choice again. For independent choices, you can give several letters together. If you're still considering another option, say so and it stays open.

Rejecting that suggestion leaves the alternatives open. Only if you allow older locations does it make sense to ask how old they can be. You can leave technical details to the agent within limits, for example “Choose how to search the saved copy, as long as it works offline.” That leaves you in charge of what staff see.

### From requirements to tasks

In phase 5, the agent completes and checks each specification against your answers and corrections. It looks for missing promises, unsupported rules and cases that could fool the tests. For example, “Unavailable” could appear while yesterday’s bin remains visible. If the outcome matters and is unclear, the agent asks before requesting approval.

Review the linked version. Ask for changes or approve that version explicitly in a new message. Every revision gets the same pause. The agent records which version you approved without copying your chat. A later change to what users experience comes back to you for a decision and renewed approval.

- Searches by label and part number share one `SPEC.md` even with separate tests. For a small feature, the agent adds the plan and tasks in separate sections with their own approval.
- If search and stock alerts ship independently, first approve a map of responsibilities, dependencies and build order. Review one spec at a time. Shared contracts have one home. Larger projects normally use `tasks/plan.md` and `tasks/todo.md`.

After all specs are approved, the agent designs the whole solution. A simple offline lookup can keep its design in the plan. For a complex app, or whenever you ask or the agent finds it useful, the plan links to `ARCHITECTURE.md` or your existing design document. It might show how a planned search service reads the current inventory and how to verify that boundary.

In phase 7, a short architecture decision record (ADR) explains a hard-to-reverse choice that would surprise future readers and involved a real trade-off. Earlier decisions are preserved.

### What the evaluation means

One reviewer tries to work from saved materials alone. Another checks the plan against your actual answers. When fresh reviewers are unavailable or disallowed, the planner discloses that it did both checks in the same conversation. You get a decision first, then evidence and links. Detailed reviews include the plan score and the evidence for all nine ratings. If you ask for a short answer or have no technical background, you can request the scores separately.

> Ready for your review. You approved search v2.
>
> **Do you approve plan v1 or want changes?**
>
> In phase 9 (Evaluate the plan), one reviewer worked out how to start from the files alone. Another checked the tasks against your answers. Work starts with reading saved inventory. A search might still depend on the network. Task 3 would catch that by looking for a known bin with the network off.
>
> Whoever builds the app needs to run that test later. You have no tests to run. I can show you the scores on request.

Suppose the approved spec requires the correct bin in under ten seconds from submitting a label, even offline. Assume everything else in the plan is complete.

| What the reviewer finds                                            | Deduction      | Result                            |
| ------------------------------------------------------------------ | -------------- | --------------------------------- |
| The design mentions offline operation, but no task covers it.      | Coverage −5    | **9.4/10 · Blocked**              |
| A task requires offline operation but only tests an online lookup. | Testability −2 | **9.8/10 · Needs revision**       |
| The corrected task below verifies the approved requirement.        | None           | **10/10 · Ready for user review** |

> **Task 3 — Staff find the right bin offline in under ten seconds.**
>
> - Start once the app can read saved inventory. Use that copy for label searches (see `SPEC.md`, Offline lookup).
> - Whoever implements search should test it with A9 saved in bin B4. Disconnect the network and submit A9 through the app. Check that B4 appears in under ten seconds from submission. Fail the check for a wrong bin, a network dependency or a result at exactly ten seconds.
> - No tests are needed from you.

For alerts that must survive a restart without duplicates, check that exactly one alert remains after restart and again after resending the same event. Checking only at the end could miss lost history because resending could recreate the alert (Testability −2). The review identifies tests still to run after implementation.

If the missing offline task also leaves a known risk unaddressed, the reviewer cites the same gap under Risk. Risk keeps 10 points and only Coverage loses 5.

After corrections the agent reviews the updated plan again. You retain the final approval decision. If your approval of plan v1 still holds, the agent reports that status without asking again.

See [SKILL.md](SKILL.md) for phase completion criteria.

### Keeping project documents current

Before handoff, the agent checks every document it wrote or updated for gaps and repetition. For example, the plan can link to the label rules in the spec while keeping the test that distinguishes `04` from `4`.

By handoff the agent creates or extends your project's `README.md` in your language. Even a small project gets a short index, for example `[Offline search](SPEC.md) — Requirements, plan and checks.` It links only to actual documents, preserves existing text and links and reuses entries on later edits.

The agent separately offers guidance for future assistants. You can preview it in chat. Editing `AGENTS.md` requires your explicit permission and preserves existing rules. For example, if the project documents a special offline check and the agent verifies the command, it might add this rule.

> Before launch, update the offline checks in `SPEC.md` for approved changes to label matching. Preserve earlier versions. Run `npm run test:offline` with the network disabled as described in `[Offline checks](SPEC.md#offline-checks)`.

See the [sources and MIT license](NOTICE.md) for the adapted guidance.
