# claude-mobile-boilerplate

The workflow that lets a phone drive a repository, written down and deployed.

**→ [jacobanana.github.io/claude-mobile-boilerplate](https://jacobanana.github.io/claude-mobile-boilerplate/)**

You open an issue, fire a Claude session at it, and put the phone away. A pull
request comes back with prose you can read, screenshots you can look at, and a
green tick. None of that works by default — it works because of about a dozen
files that sit in the repository and do the same small jobs every time.

This repo is those files, and the site that explains them is built with them.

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
