# Review

Use `review` on its own or as the final check for [implement](../implement/README.md). Identify the change and, when known, its baseline. The reviewer leaves the original workspace untouched.

```sh
npx skills@latest add jantrw/skills --skill review
```

## Example requests

> Review the attached patch for the scheduled export against the release branch. The checkout has a separate change in progress.

> Check whether the proposed search optimization preserves the order of the results and supports the claimed speedup.

## What to expect

The reviewer starts with the request and a working control. For an export, a correct filename in the build directory can still leave the published link broken. The reviewer follows the link the customer opens and checks whether the test itself placed a file there. If a later copy could hide a failed refresh, the reviewer tries different old and new contents.

For the search change, the reviewer follows the full interaction. Moving work to the next keystroke may make the first query faster. The reviewer compares typical use with a case where a simpler design could win, checks neighboring code and distinguishes a required trade-off from avoidable work.

Every reviewer checks conventions, clarity, efficiency and the smallest complete design. A focused finding identifies the affected line, a way to observe the problem and its consequence. The report distinguishes confirmed problems, missing evidence and optional refinements. A sound patch can pass unchanged.

See the [review workflow](SKILL.md), [counterexamples](references/probes.md) and [sources and license](NOTICE.md).
