// The one place that knows which repo files the page shows.
//
// Every listing on the site is a `?raw` import of the real file on disk, read
// at build time. There is no second copy of `checks.sh` in `src/`, no pasted
// excerpt of the Makefile, no "approximately what the hook does" — see the
// first invariant in CLAUDE.md. A doc site that paraphrases its own repo is
// wrong within a month, and the only reader who would notice is the one who
// trusted it.
//
// A renamed file therefore breaks `npm run build` rather than quietly serving
// a stale paragraph, which is the entire benefit.

import checksSh from '../../scripts/checks.sh?raw';
import awaitReadySh from '../../scripts/await_ready.sh?raw';
import startAppSh from '../../scripts/start_app.sh?raw';
import stopAppSh from '../../scripts/stop_app.sh?raw';
import sessionStartSh from '../../.claude/hooks/session-start.sh?raw';
import commitChecksSh from '../../.claude/hooks/commit-checks.sh?raw';
import claudeSettings from '../../.claude/settings.json?raw';
import screenshotSkill from '../../.claude/skills/app-screenshots/SKILL.md?raw';
import grillingSkill from '../../.claude/skills/grilling/SKILL.md?raw';
import explainDiffSkill from '../../.claude/skills/explain-diff-html/SKILL.md?raw';
import makefile from '../../Makefile?raw';
import pagesWorkflow from '../../.github/workflows/pages.yml?raw';
import checksWorkflow from '../../.github/workflows/checks.yml?raw';
import ciWorkflow from '../../.github/workflows/ci.yml?raw';
import epicTemplate from '../../.github/ISSUE_TEMPLATE/epic.md?raw';
import taskTemplate from '../../.github/ISSUE_TEMPLATE/task.md?raw';
import prTemplate from '../../.github/pull_request_template.md?raw';
import viteConfig from '../../vite.config.ts?raw';
import claudeMdTemplate from '../../template/CLAUDE.md?raw';

/** Repo path -> contents. The key is what the page prints as the block title. */
export const FILES: Record<string, string> = {
  'scripts/checks.sh': checksSh,
  'scripts/await_ready.sh': awaitReadySh,
  'scripts/start_app.sh': startAppSh,
  'scripts/stop_app.sh': stopAppSh,
  '.claude/hooks/session-start.sh': sessionStartSh,
  '.claude/hooks/commit-checks.sh': commitChecksSh,
  '.claude/settings.json': claudeSettings,
  '.claude/skills/app-screenshots/SKILL.md': screenshotSkill,
  '.claude/skills/grilling/SKILL.md': grillingSkill,
  '.claude/skills/explain-diff-html/SKILL.md': explainDiffSkill,
  'Makefile': makefile,
  '.github/workflows/pages.yml': pagesWorkflow,
  '.github/workflows/checks.yml': checksWorkflow,
  '.github/workflows/ci.yml': ciWorkflow,
  '.github/ISSUE_TEMPLATE/epic.md': epicTemplate,
  '.github/ISSUE_TEMPLATE/task.md': taskTemplate,
  '.github/pull_request_template.md': prTemplate,
  'vite.config.ts': viteConfig,
  'template/CLAUDE.md': claudeMdTemplate,
};

/**
 * The lines of `source` from the one containing `from` to the one containing
 * `to`, inclusive — the sanctioned way to show part of a file.
 *
 * Anchors are substrings matched against whole lines, so an excerpt is pinned
 * to something meaningful in the file ("prepare() {") rather than to a line
 * number that the next edit moves. An anchor beginning with `^` must match
 * the start of the line instead — which is how a closing brace at column 0 is
 * named without also matching the indented one four lines above it.
 *
 * A missing anchor returns the whole file rather than nothing: a doc block
 * that silently empties is worse than one showing more than it meant to,
 * because only the second is ever noticed.
 *
 * Common indentation is stripped, so an excerpt from inside a function does
 * not arrive wearing two spaces of someone else's nesting.
 */
export function slice(source: string, from?: string, to?: string): string {
  if (!from && !to) return source;

  const lines = source.split('\n');
  const start = from ? lines.findIndex((l) => matches(l, from)) : 0;
  if (start === -1) return source;

  const rest = to ? lines.slice(start + 1).findIndex((l) => matches(l, to)) : -1;
  const end = to && rest !== -1 ? start + 1 + rest : lines.length - 1;

  return dedent(lines.slice(start, end + 1)).join('\n');
}

function matches(line: string, anchor: string): boolean {
  return anchor.startsWith('^') ? line.startsWith(anchor.slice(1)) : line.includes(anchor);
}

function dedent(lines: string[]): string[] {
  const indents = lines
    .filter((l) => l.trim().length > 0)
    .map((l) => l.length - l.trimStart().length);
  const common = indents.length ? Math.min(...indents) : 0;
  return common > 0 ? lines.map((l) => l.slice(common)) : lines;
}
