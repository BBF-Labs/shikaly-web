# Changes

General policy for when changing something already-settled — behavior, a shared component's
props, a dependency, a passing test, a documented rule, anything else already relied upon
elsewhere — is warranted, and how to handle it. Not a record of past changes; git history is that.

## What warrants a change

- The thing being changed is genuinely wrong, or the real requirement/decision behind it changed.
- It's replacing a placeholder or a "planned, not yet done" state with the real thing.
- A new, deliberate decision supersedes the old one.

## What doesn't

- It's just inconvenient to keep the existing behavior/contract after an unrelated change — fix the
  unrelated change instead of loosening what it collided with.
- The fastest path to "done" is removing or weakening a constraint rather than meeting it.

## How to handle it

Update the affected thing in the same change, and state **why** in the PR description (or, absent
a PR, the commit message) — the diff already shows what changed; the description carries the
reasoning that isn't visible in the diff itself. This applies to a test, a documented rule, a
shared component's public props, a dependency bump, or anything else, not just the two examples
below.

### Worked examples

**Existing tests** — warrants a change: the behavior it verifies was intentionally changed, or the
test was wrong/flaky on its own terms, independent of any behavior change. Doesn't warrant a
change: it's inconvenient after an unrelated change, or loosening the assertion is the fastest way
to green. See `testing.md` for the suite structure this applies within.

**Settled rules (`.ai/rules/*.md`)** — warrants a revision: the decision it was based on turned out
wrong once acted on, something it marked "planned, not yet done" has actually landed, or a new
deliberate decision supersedes the old one.
Doesn't warrant a revision: one convenient exception right now — record that as a call-out inside
the existing rule instead of rewriting the rule around it. See `CLAUDE.md`'s "Project Rules"
section for the mechanics of updating a rule file.

## Related

- `testing.md` — the suite structure changes to an existing test happen within.
- `CLAUDE.md` — "Project Rules" section: when and how a rule file itself gets updated.
