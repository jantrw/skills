# Review

Use `review` on its own or as the final check for `implement`. Identify the change and, when known, its baseline. The reviewer leaves the original workspace untouched.

```sh
npx skills@latest add jantrw/skills --skill review
```

## Example requests

> Review the attached patch for the scheduled export against the release branch. The checkout has a separate change in progress.

> Check whether the proposed search optimization preserves the order of the results and supports the claimed speedup.

## What to expect

The reviewer starts with the request and a working control. For an export, a correct filename in the build directory can still leave the published link broken. The reviewer follows the link the customer opens and checks whether the test itself placed a file there. If the patch also prevents duplicate deliveries, the reviewer checks what the test would see after a second delivery. Two sends can leave the same file on disk and two messages in the recipient's inbox.

For the search change, the reviewer follows the full interaction. If typing the same query twice now avoids a request, does reopening a saved query also benefit? The reviewer counts requests for both routes and checks whether reopening requires fresh results.

## What counts as done

The [first verdict](SKILL.md#definition-of-done) tells you what must change before acceptance and why. A focused finding identifies the affected line, a way to observe the problem and the smallest correction. For example, reusing a search result across accounts could show another user's data. A shorter cache key that loses this distinction is a regression. If two designs protect the same guarantees at comparable cost and fit the project, a preference between them need not hold up the change.

See the [review workflow](SKILL.md), [counterexamples](references/probes.md) and [sources and license](NOTICE.md).
