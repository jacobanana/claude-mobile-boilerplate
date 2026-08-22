# One entry point per verb — the same words a human types, an agent types and
# CI runs. A verb that only exists in someone's shell history is a verb that
# gets re-derived, differently, in every session.
#
# Nothing in the mobile loop depends on this file: the hooks and the skills
# call scripts/*.sh by path, because a hook cannot rely on make being
# installed. It exists so that a session at a desk and a run in CI reach those
# same scripts by the same name you do — and so that `make` on its own is the
# one file a newcomer reads to learn what this repository can do.
#
# Every target is one line that shells out. The script stays the truth; make
# only gives it a name.
.DEFAULT_GOAL := help

.PHONY: help install ready dev build preview stop checks test typecheck shots clean

help:
	@echo ""
	@echo "  claude-mobile-boilerplate"
	@echo ""
	@echo "  Setup"
	@echo "    make install    npm install"
	@echo "    make ready      wait for the dev environment to be prepared"
	@echo ""
	@echo "  Develop"
	@echo "    make dev        start the dev server (detached, idempotent)"
	@echo "    make preview    build, then serve the production build"
	@echo "    make stop       stop what dev/preview started"
	@echo "    make shots      photograph the app at phone and desktop widths"
	@echo ""
	@echo "  Quality"
	@echo "    make checks     the commit gate: typecheck + unit tests (silence = pass)"
	@echo "    make typecheck  tsc --noEmit"
	@echo "    make test       vitest"
	@echo "    make build      typecheck + production build"
	@echo ""
	@echo "    make clean      remove node_modules, dist and .dev"
	@echo ""

# --- Setup -------------------------------------------------------------------

install:
	npm install

# Blocks until the environment is usable, returns instantly when it already is.
ready:
	bash scripts/await_ready.sh

# --- Develop -----------------------------------------------------------------

dev:
	bash scripts/start_app.sh

preview:
	bash scripts/start_app.sh --build

stop:
	bash scripts/stop_app.sh

# Widths, not one width: the shells this site crosses are 390 and 1440.
shots:
	node .claude/skills/app-screenshots/scripts/screenshot.mjs --width phone --width desktop --full-page

# --- Quality -----------------------------------------------------------------

# The same script the commit hook runs on a phone, reached here by the name
# CI uses. There is no second list.
checks:
	bash scripts/checks.sh

typecheck:
	npm run typecheck

test:
	npm test

build:
	npm run build

clean:
	rm -rf node_modules dist .dev
