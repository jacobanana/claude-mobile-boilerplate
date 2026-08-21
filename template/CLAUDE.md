# CLAUDE.md

<!--
A skeleton, with the reasoning in the comments. Delete the comments as you
fill it in — an agent reads this file every session and pays for every line.

The test of a CLAUDE.md is not whether it describes the project. It is
whether a session that has never seen this codebase makes the same decision a
maintainer would, without asking. Everything that fails that test is filler.

Aim for one screen per heading. When a section outgrows that, it has become a
skill (`.claude/skills/<name>/SKILL.md`) — loaded for the work it covers
instead of read on every unrelated turn.
-->

## WHAT THIS IS

<!--
Three or four sentences. What the thing is, who uses it, and the shape of it —
how many deployment targets, which parts are separate products. Not a feature
list; the mental model somebody needs before the first file makes sense.
-->

## THE ONE INVARIANT THAT MATTERS

<!--
The thing that is silently, expensively wrong when it is broken.

Every codebase has one or two: a data model mirrored in three files, a build
that only works because no path is absolute, an ordering rule the frontend
cannot re-derive. Name it, name the files it spans, and name the command that
proves it still holds.

The test of a real invariant: breaking it does not fail a test, it fails in
production, weeks later, in a way nobody traces back. Those are the only ones
worth the space here — everything else belongs in the checks.
-->

## CODEBASE MAP

<!--
Where things live, one line each, in dependency order. Enough to route a
change to the right directory on the first guess.

- `src/<x>/` — <what only lives here>. <the rule about it, if there is one>
- `src/<y>/` — …

Not an inventory. A directory whose name already says what it holds does not
need a line.
-->

## WORKFLOW

<!--
The commands, and the order. This is the section that gets used most, so put
the blocking one first.
-->

**Before any check, wait for the environment**: `bash scripts/await_ready.sh`.
<!-- Why: a fresh container has no dependencies installed, and an agent that
     meets that cold will debug it for twenty minutes. -->

**The commit gate**: `bash scripts/checks.sh` — <the fast checks>. Silence is
the pass. The Claude hook runs it before every `git commit`.

**The pre-PR gate**: `bash scripts/checks.sh && <the slower suite>`.
<!-- Name it explicitly if the two differ, and say why. "checks.sh is green"
     reads as "the branch is fine" and is how a red PR gets opened. -->

**Done means seen, not green.** <!-- If the project has a UI: name the skill,
show the two commands, and say the screenshots get sent to the chat rather
than saved to a path. A reviewer on a phone cannot check out the branch. -->

```bash
bash scripts/start_app.sh
node .claude/skills/app-screenshots/scripts/screenshot.mjs --width phone --width desktop
```

**A pull request closes its issues by name, one keyword each** — `Closes #1`
on its own line, per issue. `Closes #1, #2` links the first and drops the
rest; a bare `#1` links without closing. An issue only advanced gets
`Part of #1`.

<!--
And the line that decides how much gets built without you. Say it explicitly,
because the default is to ask, and a question costs a round trip that nobody
is at a terminal to close:
-->

Most sessions here are fired from a phone and read back as a pull request. A
stated bug, a scoped issue, a change already described — build it and push it.
Ask first only when <the genuinely ambiguous cases: the data model, a
user-facing flow, anything whose shape is a real choice>.

## CONVENTIONS THAT BITE

<!--
The section that earns its keep. Not style — style is the linter's job.

Every line here is a mistake that has already been made, ideally with the
consequence attached. "Money maths happens in integer cents" is a rule.
"Money maths happens in integer cents; rounding rules are load-bearing and
tested" is a rule somebody will not quietly undo.

Add to it when a review catches something twice. Delete from it when the
check that would have caught it lands — a rule enforced by CI does not need
to be read by a language model on every turn.
-->

- **<Rule>.** <The failure it prevents.>
- **<Rule>.** <The failure it prevents.>
