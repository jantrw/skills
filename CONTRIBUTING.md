# Contributing

Use Node.js 22 and run `npm ci` to install the development tools. Run `npm run format` to format files and `npm run check-frontmatter` to validate skill metadata.

On Linux, the [check workflow](.github/workflows/check.yml) runs Vally on each skill before `npm ci`.

Open each pull request with [what changed for users and the evidence](skills/implement-and-verify/SKILL.md#final-review). For skill changes, include a short table comparing agent outcomes on the PR base and head. Verify the claimed gain and resolve any quality regressions before approval.

For changes to project planning interviews, run the [manual interview tests](tests/project-planning.md).

For a release-worthy change, run `npm run changeset` and commit the generated file with your change. Changesets opens a version PR after the changeset reaches `main`. Merging the version PR updates the repository-wide version and changelog, and the release workflow creates the Git tag and GitHub Release.
