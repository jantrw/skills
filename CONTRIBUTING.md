# Contributing

Use Node.js 22 and run `npm ci` to install the development tools. Run `npm run format` to format files and `npm run check-frontmatter` to validate skill metadata.

The [check workflow](.github/workflows/check.yml) validates a clean checkout before `npm ci`. It runs Vally on each skill and Claude Code's strict directory checks. Before submitting to Claude's directory, run [Validate in the developer portal](https://claude.com/docs/plugins/pre-submission-checklist#validate-in-the-developer-portal) for additional checks such as name availability. The root npm lockfile triggers manual review. Local validation cannot predict the outcome of the security scan or policy review.

For a release-worthy change, run `npm run changeset` and commit the generated file with your change. Changesets opens a version PR after the changeset reaches `main`. Merging the version PR updates the repository-wide version and changelog, and the release workflow creates the Git tag and GitHub Release.
