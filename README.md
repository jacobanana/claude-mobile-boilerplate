# claude-mobile-boilerplate

The workflow that lets a phone drive a repository, written down and deployed.

**→ [jacobanana.github.io/claude-mobile-boilerplate](https://jacobanana.github.io/claude-mobile-boilerplate/)**

You open an issue, fire a Claude session at it, and put the phone away. A pull
request comes back with prose you can read, screenshots you can look at, and a
green tick. None of that works by default — it works because of about a dozen
files that sit in the repository and do the same small jobs every time.

This repo is those files, and the site that explains them is built with them.

## How to use this

Open a Claude session in **your own repository** — the phone is fine — and send
this:

```text
Read https://raw.githubusercontent.com/jacobanana/claude-mobile-boilerplate/main/.claude/skills/adopt-loop/SKILL.md and follow it in this repo.
```

That file is the `adopt-loop` skill. Nothing to clone or install first, and it
is written to be run against a repository it has never seen:

1. **It reads your repo before it copies anything** — the manifests, the
   directories your commits actually touch, the checks CI already runs.
2. **It proposes the copy file by file**, and never overwrites a file you
   already have without showing you the diff.
3. **It rewrites the four files that are about your stack** rather than about
   this one: `checks.sh`, the filter in `commit-checks.sh`, `start_app.sh`,
   and `CLAUDE.md`.
4. **It proves each of them.** The gate seen red as well as green — a gate
   never seen fail is not known to be a gate — and the commit filter tested
   against paths your repo has really committed.
5. **It ends on a branch and a pull request**, so what it did is a diff you
   read rather than a transcript you scroll.

To keep the skill to hand instead, so that `adopt the loop here` works in any
later session:

```bash
mkdir -p .claude/skills/adopt-loop
curl -fsSL https://raw.githubusercontent.com/jacobanana/claude-mobile-boilerplate/main/.claude/skills/adopt-loop/SKILL.md \
  -o .claude/skills/adopt-loop/SKILL.md
```

Doing it by hand is four files and an afternoon —
[the site walks through the tree](https://jacobanana.github.io/claude-mobile-boilerplate/#adapt),
including the one line in each hook that looks reusable and is not.

## What's in it

| | |
| --- | --- |
| `CLAUDE.md` | The project brief the agent reads every session. `template/CLAUDE.md` is an annotated skeleton to start from. |
| `.claude/hooks/session-start.sh` | Prepares a fresh container in the background before the first prompt is answered. |
| `.claude/hooks/commit-checks.sh` | Denies `git commit` until the checks pass, with the failure report attached. |
| `.claude/skills/app-screenshots/` | Photographs the running app at phone and desktop widths. |
| `.claude/skills/adopt-loop/` | Installs all of the above into an existing repo, adapted to the stack that is actually there. |
| `scripts/await_ready.sh` | Blocks until the environment is ready; returns instantly when it is. |
| `scripts/start_app.sh` | The one entry point to a running app, idempotent and detached. |
| `scripts/checks.sh` | The fast gate. One home, shared by the hook, CI and `make checks`. |
| `Makefile` | One entry point per verb — the same vocabulary for you and the agent. |
| `.github/` | The reusable checks workflow, Pages deployment, and the issue/PR templates. |

## Running the site

```bash
make install
make dev        # http://127.0.0.1:5173
make checks     # the gate — silence is the pass
make shots      # photograph it at phone and desktop widths
```

Every code listing on the site is a `?raw` import of the real file on disk, so
the page cannot drift from the repository it documents.
