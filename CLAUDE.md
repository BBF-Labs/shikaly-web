@AGENTS.md

# Project Rules

This project has committed rules in `.ai/rules` — settled decisions and standing conventions,
not just recorded history. Before creating or editing any file, open `.ai/rules/index.md` first
(it maps file globs to the rule files that govern them), and read every rule file whose glob
covers the path(s) you're about to touch. If `.ai/rules` doesn't exist, continue without it.

Update the relevant rule file **in the same change** whenever:

- you settle a new durable convention or discover a real gotcha (a library/framework behavior that
  will bite the next person too, not a one-off bug in current code);
- you finish something a rule file already marked "planned, not yet done" — replace that note with
  the real convention instead of leaving the doc describing a state that's no longer true;
- you deliberately deviate from an existing rule — state it in the rule file as a recorded
  decision, not just in a commit message, so the next person doesn't "fix" it back.

If no existing file fits, add a new one under `.ai/rules/` and list it in `index.md`. Keep rule
files scoped to durable, generic, or framework-level facts — not a snapshot of today's
implementation detail that's expected to change, and not a one-off bug note (that belongs in an
issue or a commit, not here).
