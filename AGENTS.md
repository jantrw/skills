# Working on this skill collection

This repository contains reusable Agent Skills for AI agents, along with a cross-platform installer and checks for the skill packages.

- Keep reusable agent instructions in `skills/<name>/SKILL.md` and user-facing examples in the skill's README. When changing a workflow, update the examples it affects.
- Keep shared instructions and examples harness-neutral. When naming harnesses or agents, use examples from several supported integrations. Label harness-specific requirements and installation targets. Check the [root README](README.md) when changing installation or compatibility.
- From the repository root, run `npm run format:check`, `npm run check-frontmatter`, and `npm test`. For each changed skill, also run the isolated Python validator as documented in the maintainer's `~/.agents/skill-tools/README.md`.
- For release-worthy changes, follow [CONTRIBUTING.md](CONTRIBUTING.md). Choose patch (`0.0.x`) for small changes and minor (`0.x.0`) for larger changes. Do not default to minor or major (`x.0.0`). Get explicit approval before publishing a release or merging its version PR.
