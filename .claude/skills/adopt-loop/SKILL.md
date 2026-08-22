---
name: adopt-loop
description: Install the mobile Claude workflow — the SessionStart and commit-gate hooks, checks.sh, start_app.sh, the skills and the CI job — into an existing repository, adapted to the stack that is actually there. Use when asked to set up claude-mobile-boilerplate in a project, add a commit gate or a SessionStart hook, prepare a repo for Claude Code on the web or on a phone, or when a copied hook is skipping commits it should be checking.
---

# Adopting the loop in this repository

Copy the machinery, rewrite the four files that are about the project. The
machinery is genuinely reusable; the four are not, and a copy that looks
reusable is the failure this skill exists to prevent.

**The rule: nothing lands until it has been read against this repo.** A hook
copied verbatim from a single-page Vite site into a monorepo does not error —
it exits 0 and checks nothing, forever, while the settings file says the gate
is installed. Every step below ends in a command that proves the opposite.

Work in the repository the user is in. Do not ask which stack it is; find out.

---

## 1. Inventory — what is actually here

Run this first, and read it before copying anything. Every later decision
comes out of this output rather than out of a guess about the stack.

```bash
echo "=== top level ==="; ls -A | grep -v '^\.git$'
echo "=== manifests ==="; ls package.json pyproject.toml go.mod Cargo.toml Gemfile composer.json requirements.txt docker-compose.yml 2>/dev/null
echo "=== where code lives (by commit volume) ==="
git log --format= --name-only -n 400 | grep . | cut -d/ -f1 | sort | uniq -c | sort -rn | head -12
echo "=== scripts already defined ==="; sed -n '/"scripts"/,/}/p' package.json 2>/dev/null
find . -maxdepth 3 -name '*.json' -path '*/package.json' -not -path '*/node_modules/*' 2>/dev/null
echo "=== what CI already runs ==="; ls .github/workflows 2>/dev/null && grep -rhn 'run:' .github/workflows 2>/dev/null | head -30
echo "=== what is already installed ==="; ls -A .claude .claude/hooks .claude/skills scripts Makefile CLAUDE.md 2>/dev/null
```

Three things to settle from it, and say them back to the user in one line each:

- **The stack**, and whether there is more than one — a `frontend/` beside a
  `src/` is two, and two changes everything in step 4.
- **The fast checks that already exist.** Lint, types, unit tests: whatever CI
  runs before its slow suite. Do not invent checks; adopt the ones already
  trusted here.
- **The slow suite**, if there is one — a database test run, an e2e pass.
  It belongs to the pre-PR gate, not the commit gate.

If `.claude/hooks/` already exists, this is a re-adoption: read those hooks
first and treat step 4 as a review of them, not a fresh write.

## 2. Fetch the boilerplate — into a temp dir, never into the repo

```bash
git clone --depth 1 https://github.com/jacobanana/claude-mobile-boilerplate \
  "${TMPDIR:-/tmp}/cmb" 2>/dev/null || git -C "${TMPDIR:-/tmp}/cmb" pull --ff-only
```

Offer the copy before making it, listing what would be created and what
already exists. **Never overwrite a file that is already there** — show its
diff against the boilerplate version and let the user choose.

Copies over unchanged, machinery:

| | |
| --- | --- |
| `.claude/hooks/session-start.sh` | Only its two strings change (step 4). |
| `.claude/hooks/commit-checks.sh` | Only its path filter changes (step 4). |
| `.claude/settings.json` | Verbatim, unless hooks are already configured — then merge, don't replace. |
| `.claude/skills/app-screenshots/` | Only if the project has a UI. Its port comes from `.dev/base_url`, so it follows `start_app.sh`. |
| `.claude/skills/grilling/`, `explain-diff-html/` | Verbatim. Neither knows anything about the stack. |
| `scripts/await_ready.sh`, `scripts/stop_app.sh` | Verbatim. They are about `.dev/`, not about the app. |
| `.github/workflows/checks.yml`, `.github/ISSUE_TEMPLATE/`, `pull_request_template.md` | Adjust the runtime setup step; the shape holds. |

Do not copy: `template/CLAUDE.md` (it is a skeleton to *read*, not a file to
ship), `pages.yml` unless the project really does deploy a static site to
Pages, `Makefile` until step 6, and nothing at all from `src/` — that is the
example site, not the boilerplate.

Add `.dev/` to `.gitignore` now. It is the only runtime directory and every
script below writes into it.

## 3. `scripts/checks.sh` — the fast gate

This is the one file everything else refers to, so write it first. It prints a
failure report and exits 1, or exits 0 in silence.

Its legs are the commands from the inventory, not a list from memory:

| Stack found | Legs |
| --- | --- |
| Node/TS | `npm run typecheck` (or `npx tsc -b`), `npm test`, `npm run lint` if configured |
| Python | `uv run ruff format --check .`, `uv run ruff check .`, `uv run mypy src` |
| Go | `go vet ./...`, `gofmt -l .`, `go test ./...` if it is seconds not minutes |
| Rust | `cargo fmt --check`, `cargo clippy -- -D warnings` |

Three properties, each of which has been got wrong:

- **Fast only.** Anything needing a database, a browser or a minute belongs in
  the pre-PR gate. A two-minute wait between a change and a commit gets the
  gate disabled within a week.
- **A missing dependency reports its cause, not a cascade.** Bail with
  `node_modules is missing — run scripts/await_ready.sh` rather than letting
  the reader read forty lines of module-resolution errors that say nothing
  about the real problem. The same for a generated file: absent codegen
  produces a TS2307 storm whose first line is a lie.
- **On a repo with more than one stack, take scope arguments** —
  `checks.sh [backend] [frontend]` — so the hook can run only the half that
  changed. And **no argument must mean everything, not nothing**: a bare run
  that silently checked nothing is indistinguishable at the call site from one
  that passed, and a bare run is exactly what `CLAUDE.md` tells a reader to do.

Prove it both ways before moving on — a gate never seen red is not known to be
a gate:

```bash
bash scripts/checks.sh; echo "clean tree -> exit $?"     # expect 0, silent
# then break something on purpose (a type error), re-run, expect 1 + a report,
# and read the report: it is what the model gets handed. Revert.
```

## 4. `.claude/hooks/commit-checks.sh` — the filter is the whole job

Everything above the filter is machinery and copies verbatim: the payload
parse, the `git commit` regex that also catches `cd x && git commit`, the
`--dry-run` and `CLAUDE_SKIP_COMMIT_CHECKS=1` escape hatches, the `jq` deny
block that hands the failure report back as the reason.

The filter is not. In the boilerplate it reads:

```bash
grep -Eq '^(src/|index\.html$|package(-lock)?\.json$|tsconfig\.json$|vite\.config\.ts$)' <<<"$changed" || exit 0
```

Those are one Vite site's paths. **Carried into another layout it fails open
and says nothing** — `frontend/src/App.tsx`, `app/models/user.py` and
`packages/web/src/App.tsx` all miss `^src/`, the hook exits 0, and the commit
sails through an installed gate that never ran. Nothing in the transcript
mentions it; the settings file still says the hook is configured.

So derive the filter from the inventory's commit-volume list, and on a
multi-stack repo make it a routing decision rather than a skip:

```bash
scopes=()
grep -Eq '\.py$|^pyproject\.toml$' <<<"$changed" && scopes+=(backend)
grep -q '^frontend/' <<<"$changed" && scopes+=(frontend)
[[ ${#scopes[@]} -eq 0 ]] && exit 0
report=$(scripts/checks.sh "${scopes[@]}") && exit 0
```

Then test it against paths this repository has really committed, which is the
only test that catches a filter written for the wrong layout:

```bash
changed=$(git log --format= --name-only -n 200 | grep . | sort -u)
grep -E '<your filter>' <<<"$changed" | head          # should be the code
grep -Ev '<your filter>' <<<"$changed" | head         # should be docs and config only
```

A path in the second list that a check would have covered is a hole. A repo
whose docs and code share a directory is better off with no filter at all —
paying for a fast gate on a README commit is cheaper than a gate that is
sometimes not there.

## 5. `session-start.sh` and `start_app.sh` — the fresh container

`session-start.sh` copies verbatim. Its structure — marker check, detached
`setsid nohup` run, a `jq` payload — is about containers, not about the stack.
**Its two strings are not**, and both are read by the model as fact:

- The `context` line names what preparation is doing, so the reader knows what
  the wait is for: `npm install` on a single-page site;
  `Postgres, uv sync, migrations, dev users, npm install, API types` on a
  full-stack one.
- The `additionalContext` sentence names the commands to wait for and the
  failure signature to *not* debug — `pytest, tsc, alembic` and "a TS2307
  cascade" where the boilerplate says `npm test` and "a missing module".

A sentence here that describes a different project is worse than no hook at
all: the hook's whole payload is a claim in the model's context, at the top of
the session, and it will be believed.

`start_app.sh` is the file with real work in it. Keep the contract and rewrite
the inside:

- `prepare()` does everything a checkout needs before any check can run —
  install, database up, migrations, seed users, codegen — and ends by touching
  `.dev/prepared`. That marker is what lets `await_ready.sh` return in
  milliseconds on a warm container.
- `--prepare-only` must stop after that, without starting servers. It is what
  the hook runs.
- Idempotent: a server already answering is reused. It gets called before
  every screenshot run.
- Detached with `setsid`, pids and logs in `.dev/`, and poll the real URL with
  `curl --noproxy '*'` — a container's `HTTPS_PROXY` must not be consulted for
  localhost.
- On a cold container this is minutes. Start independent work concurrently
  (database, dependency install, package install) and print a slowest-first
  timing summary, so "startup is slow" is answerable from the log it already
  wrote.

Verify the contract rather than the script:

```bash
rm -f .dev/prepared && time bash scripts/await_ready.sh   # cold: does the work
time bash scripts/await_ready.sh                          # warm: milliseconds
time .claude/hooks/session-start.sh </dev/null | jq .     # seconds, valid JSON
```

The last one is in front of the first prompt of every session. If it blocks,
the detach is broken.

## 6. `CLAUDE.md`, and only then the rest

Write the shortest useful version from `template/CLAUDE.md` in the clone —
read its comments, then delete them. The load-bearing parts are the workflow
commands, and the line saying when to build without asking; without that line
the default is to ask, and the user is on a train.

Do not paraphrase the scripts into it. Name them and let them be read.

Then, once the four above are true: the `Makefile` (one line per verb, each
shelling out to a script), the CI job calling the same `checks.sh`, and the
issue templates last — once you know which headings you keep repeating.

## 7. Report

Say what was installed, what was adapted and to what, and what was skipped and
why. Show the filter test from step 4 and the timing from step 5 — those two
are the evidence that the gate runs and the hook returns. Then commit on a
branch and open a pull request; the diff is what the user reviews on a phone.
