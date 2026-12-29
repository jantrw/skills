# ai-toolkit

## 0.9.3

### Patch Changes

- b84a8a1: Run a final review of integrated changes in implement-and-verify. Fresh reviewers derive expectations before examining the code and tests, then check correctness and design independently.
- b1a41dd: Compare replacements with the code they supersede and check the integrated change for simplifications that preserve behavior and clarity.
- a2b7d92: Compare feasible designs before implementation and verify that reviews catch avoidable regressions without expanding the scope to unrelated defects.

## 0.9.2

### Patch Changes

- 3104579: Show `agent-maxxing` in the Codex skill list while keeping session reviews opt-in.

## 0.9.1

### Patch Changes

- fcc1215: Highlight planning questions, show the full goal where users confirm it and offer interactive choices again after clarification.

## 0.9.0

### Minor Changes

- 88e3fc2: Coordinate implementation and independent reviews through the original conversation, route blocking decisions back to the team and verify combined changes against real contracts.

## 0.8.0

### Minor Changes

- 3bb4f18: Add implement-and-verify for bug fixes, features, refactorings and independent reviews. It checks intended behavior, challenges the test setup and probes risks introduced by the change.

### Patch Changes

- 87a1112: Avoid repeating project-planning recommendations and recaps while waiting for an answer.
- 1b05060: Number interview topics in project-planning and recap confirmed decisions while saving drafts quietly.
- d43a5e8: `agent-maxxing` weighs fixes against leaving guidance unchanged and asks which cases a narrower solution would miss before recommending broader instructions.
- 21e1cd4: Pair interactive choices with lettered answers in project-planning interviews and accept multiple letters together for independent options.
- a1e1e7d: Resolve gaps in project goals and first-release scope before exploring details. Ground follow-up questions in the customer's experience.
- 2917d7b: Clarify when project-planning interviews move from choosing first-release capabilities to exploring their use.

## 0.7.2

### Patch Changes

- d712d60: Check project-planning documents for gaps and repetition, clarify which rules apply, and catch tests that mask failures.
- 73fef82: Use interactive choices by default in project-planning interviews.

## 0.7.1

### Patch Changes

- 9f0370d: Keep the project-planning spec draft and glossary current throughout the interview. Document complex designs and index planning documents in the project README.
- 36916b5: `project-planning` names each phase and moves on automatically when it finishes. You can revise earlier answers at any time without repeated reminders.

## 0.7.0

### Minor Changes

- b796fef: `project-planning` includes local guides for all nine phases. They help you weigh technical choices, check each specification against your answers and assess whether someone can start from the saved plan alone.
- 9e7ac54: Use `agent-maxxing` to review coding sessions, check retrospective findings against evidence and verify fixes you approve.

### Patch Changes

- 8ac45af: `agent-maxxing` selects verification cases that expose plausible incorrect fixes and clarifies which approved changes proceed directly when you simulate only some of them.

  `project-planning` reuses valid approvals and shows how a single finding affects multiple review categories without deducting twice.

## 0.6.1

### Patch Changes

- 6276eac: Remove CI checks and submission guidance for Anthropic's public plugin directory.

## 0.6.0

### Minor Changes

- 1e5b225: Add an Agent Plugins v1.0.0 manifest so GitHub Copilot can discover both AI Toolkit skills at the repository root.
- d580cfa: Rename the plugin to AI Toolkit. Existing users must uninstall `jantrw-skills` and install `ai-toolkit@jantrw`.

  Add a plugin icon and keep the Claude, Codex and marketplace versions in sync with each release.

## 0.5.0

### Minor Changes

- 3b1539f: Install the skill collection as a plugin in Codex, Claude Code or GitHub Copilot CLI.

## 0.4.0

### Minor Changes

- 55d044d: Add idea intake and the `interview-me` dependency to `project-planning`. Carry prior answers into later phases and use native question dialogs for decisions. Check for `grilling` when the installed `grill-me` forwards to it.

  Skip unnecessary interviews and idea exploration. Approve each capability spec before shared design, preserve earlier ADRs and review the combined plan against nine scored criteria.

  Block plans with uncovered requirements and distinguish tasks missing verification. Offer to add document maintenance guidance to the project's `AGENTS.md` with permission.

  Install missing skills, preserve existing copies, and report malformed skills or occupied install paths as errors.

## 0.3.0

### Minor Changes

- b94679e: Support multiple agent harnesses in the missing-skill installer and document the project-planning workflow.

## 0.2.0

### Minor Changes

- 12d10ea: Add `project-planning` to guide a project through seven planning phases, from idea refinement to an implementation plan with testable tasks.

  Add a cross-platform command to install missing Codex skills and planning dependencies. `project-planning` can also install its missing dependencies after asking for approval.

## 0.1.1

### Patch Changes

- 7a20b47: Make retro-loop proposals address recurring failure causes and use plain consecutive numbers.

## 0.1.0

### Minor Changes

- 9094630: Introduce versioned releases for the skill collection, starting with retro-loop.
