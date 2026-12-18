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

If your purpose or desired outcome is unclear, the agent asks one question at a time until you confirm its interpretation. If the direction or scope is still open, compare alternatives and choose one. After exploring options, you can ask to save a separate brief. Planning continues without waiting for a storage decision.

From the first agreement, the agent updates a draft specification before asking the next question. For example, it records “under ten seconds” and leaves the starting point open. If you clarify that timing starts when staff submit a label, it updates the draft. Shared terms like “bin” go in the project glossary as you agree on their meaning. If you restart, the agent checks the saved documents and picks up at the next open question.

With a complete brief, the agent checks available project evidence first. If labels `04` and `4` identify different bins, the agent keeps them distinct. It might ask “In phase 3, we'll challenge the idea using a real example. What happened the last time you looked for a bin?” A recent move could lead to this choice.

> An old location can send staff to the wrong aisle. Hiding it can leave them without directions. Since you said a wasted trip is worse, I recommend hiding outdated locations. Should staff ever see an old location?

Only if you allow older locations does it make sense to ask how old they can be. You can leave technical details to the agent within limits, for example “Choose how to search the saved copy, as long as it works offline.” That leaves you in charge of what staff see.

### From requirements to tasks

In phase 5, the agent completes and checks each specification against your answers and corrections. It looks for missing promises, unsupported rules and cases that could fool the tests. For example, “Unavailable” could appear while yesterday’s bin remains visible. If the outcome matters and is unclear, the agent asks before requesting approval.

Review the linked version. Ask for changes or approve that version explicitly in a new message. Every revision gets the same pause. Approved versions stay identifiable across sessions without copying your chat. A later change to what users experience comes back to you for a decision and renewed approval.

- A small search feature can use one `SPEC.md` including any necessary definitions. The agent adds the plan and tasks later in separate sections with their own approval.
- For independent capabilities like search and stock alerts, first approve a map of responsibilities, dependencies and build order. Review one spec at a time. Shared contracts have one home. Larger projects normally use `tasks/plan.md` and `tasks/todo.md`.

After all specs are approved, the agent designs the whole solution. In phase 7, a short architecture decision record (ADR) explains a hard-to-reverse choice that would surprise future readers and involved a real trade-off. Earlier decisions are preserved.

### What the evaluation means

One reviewer tries to work from saved materials alone. Another checks the plan against your actual answers. When fresh reviewers are unavailable or disallowed, the planner discloses that it did both checks in the same conversation. You get a decision first, then evidence and links. Detailed reviews include the plan score and the evidence for all nine ratings. If you ask for a short answer or have no technical background, you can request the scores separately.

> Ready for your review. You approved search v2. Do you approve plan v1 or want changes?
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

The reviewer also checks whether the proposed tests would catch failures. For example, if the only syntax check passes several files to a tool that checks just the first, the plan needs revision (Testability −2). The review explains how critical checks would catch failures and identifies tests still to run after implementation.

If the missing offline task also leaves a known risk unaddressed, the reviewer cites the same gap under Risk. Risk keeps 10 points and only Coverage loses 5.

After corrections the agent reviews the updated plan again. You retain the final approval decision. If you return after approving plan v1 and its approval still holds, the agent reports that status without asking again.

See [SKILL.md](SKILL.md) for phase completion criteria.

### Keeping project documents current

When the plan is ready, the agent offers help keeping documents current. Plan approval leaves that advice in chat. You can request a preview or separately authorize an update to instructions for future assistants. For example, a project using `npm test` might use these rules.

> When search behavior changes, check the approved version in `SPEC.md` and update it only with approval. Preserve earlier decisions in `docs/adr/`. Follow `tasks/plan.md`. Run `npm test` and the offline checks in `tasks/todo.md` before marking search complete. After acceptance, archive the temporary plan and checklist and repair links.

See the [sources and MIT license](NOTICE.md) for the adapted guidance.
