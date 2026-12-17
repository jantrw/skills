# Planning sources and notices

AI Toolkit maintains the planning workflow here. The revisions below identify sources for the adapted guidance. The skill uses its local files at runtime. Each contribution is covered by the MIT license below.

## Addy Osmani

[addyosmani/agent-skills at 57d90c8b288b6d87787e6451f24af6e095ef4488](https://github.com/addyosmani/agent-skills/tree/57d90c8b288b6d87787e6451f24af6e095ef4488/skills). Paths are relative to `skills/`.

- **Phase 1** adapts `interview-me/SKILL.md`. The user confirms or corrects the interpretation directly, so confidence estimates and prediction counts add no evidence. The next phase stays fixed.
- **Phase 2** condenses `idea-refine/SKILL.md` and `idea-refine/refinement-criteria.md` into a comparison and an assumption check. Fixed counts of questions and variants would reopen settled choices. A local example replaces the framework catalog and transcripts. Optional saving needs no setup script.
- **Phase 5** uses the scope and specification steps from `spec-driven-development/SKILL.md`. [Specification](references/specification.md) retains capability boundaries, provider contracts and follow-up changes. Later phases plan across modules, so per-module planning, implementation and linked build workflows are excluded.
- **Phase 7** retains project conventions and decision history from `documentation-and-adrs/SKILL.md`. Other documentation maintenance falls outside the planning handoff.
- **Phase 8** adapts `planning-and-task-breakdown/SKILL.md` and its `references/shared/definition-of-done.md`. [Planning](references/planning.md) keeps ordering, work protection, task acceptance and standing checks. Project risks determine checkpoints. Fixed file counts, execution schedules and downstream delivery workflows would prescribe implementation.

## Matt Pocock

[mattpocock/skills at 62f43a18177be6ec82da242e59ffbc490a4c22ea](https://github.com/mattpocock/skills/tree/62f43a18177be6ec82da242e59ffbc490a4c22ea/skills/productivity/grill-me).

- **Phase 3** takes evidence-first questioning, one decision at a time with a recommendation, from `skills/productivity/grill-me/SKILL.md`.

[mattpocock/skills at 0cf239c83ccd814b53e8d526dd7bef0e9a49aca3](https://github.com/mattpocock/skills/tree/0cf239c83ccd814b53e8d526dd7bef0e9a49aca3/skills). Paths are relative to `skills/`.

- **Phase 3** also incorporates `productivity/grilling/SKILL.md`, the target of `productivity/grill-me/SKILL.md` at this revision. It keeps fresh fact-finding where possible and reassesses dependent decisions after each answer. This also works without batching questions, agent-specific formatting or a forwarding skill.
- **Phase 4** condenses `engineering/domain-modeling/SKILL.md` and `engineering/domain-modeling/GLOSSARY-FORMAT.md` to vocabulary, context, conflicting evidence and edge cases.
- **Phase 6** adapts `engineering/codebase-design/SKILL.md` and `engineering/codebase-design/DEEPENING.md`. [Planning](references/planning.md) focuses on responsibilities, contracts and checks. The existing decision process covers competing designs without the parallel workflow in `DESIGN-IT-TWICE.md`. Refactoring and test deletion fall outside planning.

[mattpocock/skills at 61703f8f71d668e40369940cc95e0d758d02e67b](https://github.com/mattpocock/skills/blob/61703f8f71d668e40369940cc95e0d758d02e67b/skills/engineering/domain-modeling/ADR-FORMAT.md).

- **Phase 7** adapts the three selection criteria, short format, default location and numbering from `skills/engineering/domain-modeling/ADR-FORMAT.md`. This workflow retains and links earlier records when a decision changes.

The adaptations exclude outside quotations, linked articles and third-party examples. The inventory examples are local to this skill.

## License

```text
MIT License

Copyright (c) 2026 Jan Trautwein
Copyright (c) 2025 Addy Osmani
Copyright (c) 2026 Matt Pocock

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
