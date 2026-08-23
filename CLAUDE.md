# CLAUDE.md

## WHAT THIS IS

The workflow that lets a phone drive a repository, written down and deployed.

Two things live here and they are the same thing:

1. **The boilerplate** — `.claude/`, `scripts/`, `Makefile`, `.github/`, and
   this file. Copy them into a project and the loop works there.
2. **The site** — a Vite single page at
   https://jacobanana.github.io/claude-mobile-boilerplate/ that explains the
   loop, built with the boilerplate it explains.

So the site is not a description of the workflow. It is a running instance of
it, and every code sample on the page is read out of the real file at build
time. Change `scripts/checks.sh` and the page that documents `checks.sh`
changes with it.

## THE ONE INVARIANT THAT MATTERS

**The page quotes the repo; it never restates it.**

Every file listing on the site comes from a `?raw` import in
`src/content/files.ts` of the actual file on disk. There is no second copy of
`checks.sh` inside `src/`, no pasted excerpt of the Makefile, no
"approximately what the hook does". A doc site that paraphrases its own repo
is wrong within a month and nobody finds out, because the only reader who
would notice is the one who trusted it.

If you need to show part of a file, excerpt it with `data-from` / `data-to` on
the placeholder — `slice()` in `src/content/files.ts` matches those against
whole lines, and an anchor beginning with `^` matches the start of one. Anchor
to something meaningful in the file, never to a line number. Do not paste.

## THE SECOND INVARIANT: NOTHING NAMES AN ABSOLUTE PATH

The site is served from `/claude-mobile-boilerplate/` on GitHub Pages and from
`/` in dev. `vite.config.ts` sets `base: './'`, and every in-page link is a
`#fragment`. Write `/assets/…` or a router with absolute paths anywhere in
that chain and the built site 404s on Pages while working perfectly on
localhost — which is the version you are looking at when you decide it is
fine.

## CODEBASE MAP

- `src/main.ts` — wiring only: mounts the behaviours below against `index.html`.
- `src/content/files.ts` — the `?raw` imports and the excerpt slicer. The one
  place that knows which repo files the page shows.
- `src/content/screens.ts` — the same idea for the phone illustrations: the
  one place that knows which SVG the page can draw.
- `src/content/diagrams.ts` — the same idea again for the page-level
  drawings: not a phone, no app label, the page's own palette.
- `src/illustrations/*.svg` — the phone screens, and `system.svg`, the one
  drawing of the whole wiring. Geometry and classes only; see the conventions
  below.
- `src/screens.ts` — fills the `[data-screen]` placeholders in `index.html`,
  and draws the `data-tap` ring on the control that step tells you to press.
- `src/motion.ts` — the scroll reveals. The one place that decides *what*
  animates; the selectors are here rather than as attributes in the markup.
- `src/observe.ts` — the two observers `motion.ts` and `nav.ts` need, written
  out rather than imported: Motion's own `inView` and `scroll` live in its
  full build and drag the whole engine in behind them.
- `src/diagram.ts` — fills the `[data-diagram]` placeholders in `index.html`
  by inlining the SVG, so it inherits the page's tokens in both themes.
- `src/code.ts` — fills the `[data-file]` placeholders in `index.html`, and
  highlights the inline samples written directly in it.
- `src/highlight.ts` — a small tokeniser for the code blocks (bash, ts, md,
  yaml, make). Pure, and the first thing Vitest actually tests.
- `src/qr.ts` — a QR encoder, and the SVG it draws. No dependency: the site
  ships one, and this is the arithmetic instead. Pure, and the second thing
  Vitest actually tests.
- `src/share.ts` — the masthead's share button and the full-screen sheet it
  opens. Encodes `location`, never a URL written down.
- `src/nav.ts` — table of contents, scrollspy, the mobile nav, and the
  progress rail: a fill bound to scroll position and a marker on the current
  section.
- `src/copy.ts` — copy-to-clipboard on every code block, `pre.plain` included.
- `index.html` — all of the prose. Content is HTML because it is content;
  TypeScript is for behaviour.
- `scripts/`, `.claude/`, `.github/`, `Makefile` — the boilerplate itself, and
  therefore also the site's own subject matter.

## WORKFLOW

**Before any check, wait for the environment**: `bash scripts/await_ready.sh`.
A container is cloned fresh for every web and mobile session with no
`node_modules`. It returns instantly when the container is warm. Do not
diagnose a failing test or a missing module before it has returned.

**The commit gate**: `bash scripts/checks.sh` — typecheck, Vitest. Silence is
the pass. The Claude `PreToolUse` hook runs it before every `git commit`, so a
red branch cannot be committed by accident.

**The pre-PR gate**: `bash scripts/checks.sh && npm run build`. The build is
what catches a `?raw` import of a file that has been renamed — a typecheck
does not resolve it, and Vitest never loads it.

**Done means seen, not green.** Any change to the page gets exercised in the
running site and shown as screenshots (load the `app-screenshots` skill), not
described:

```bash
bash scripts/start_app.sh
node .claude/skills/app-screenshots/scripts/screenshot.mjs --width phone --width desktop
```

**Always send the screenshots to the chat** with `SendUserFile`, in the same
turn you take them — do not merely save them under `.dev/screenshots/` and say
where they are. Most sessions here are read on a phone; a path is not a
picture. Send them as you go, not batched at the very end.

**A pull request closes its issues by name, one keyword each.** `Closes #1,
#2` links the first and silently drops the rest; a bare `#1` links without
ever closing. An issue the branch only advances gets `Part of #1`, so it
survives the merge.

Most sessions here are fired from a phone and read back as a pull request. A
stated bug, a scoped issue, a change already described — build it and push it.
Ask first only when the shape of the workflow itself would change: a new
section on the page, a different loop, a boilerplate file that behaves
differently from the one it is copied from.

## CONVENTIONS THAT BITE

- **The boilerplate files are the product.** `scripts/checks.sh` is not
  scaffolding for this site — it is the thing being shipped, and it is read by
  people deciding whether to adopt it. Its comments explain *why*, because the
  *what* is already in the code underneath.
- **A comment in a boilerplate file earns its place by naming the failure it
  prevents.** `# setsid detaches it from the session's process group, so the
  hook returns now and the work survives` is worth its line. `# start the
  server` is not.
- **`.dev/` is the only runtime directory**, and it is gitignored: logs, pids,
  the prepared marker, the base URL, screenshots. Nothing at the repo root.
- **Prose lives in `index.html`, behaviour in `src/`.** A section added as a
  template literal in TypeScript is a section nobody can find later.
- **Every section is a `<section id>` with an `<h2>`**, because `nav.ts`
  builds the table of contents from exactly that and silently omits anything
  shaped differently. There are two `[data-toc]` containers — the phone strip
  and the desktop rail — and both get filled; a `querySelector` there leaves
  one of them empty at one width only.
- **Six sections, and two of them are several parts long.** *How it works* and
  *Use it* carry their parts as `section > h3` — serif, ruled above, and
  anchored (`#hooks`, `#skills`, `#deploy`, `#parts`, `#adopt-skill`), because
  the rest of the page links into them by name. A chapter inside one of those
  parts is therefore an `<h4>`, styled back up to chapter weight by
  `.chapter > h4`. Demote either level and the page keeps six headings that
  all look alike.
- **Grid children need their placement spelled out, twice over.** In `.flow`
  every child says `grid-column: 2`, because auto-placement otherwise drops the
  next element into the 1.6rem dot column and sets a heading one letter per
  line. And a chip inside one says `justify-self: start`, because a grid item
  stretches to its column and `display: inline-block` does not stop it — it
  renders as a full-width bar. Both typecheck, lint, and read fine in the
  markup.
- **The phone screens carry invented data, and no colour of their own.** They
  are drawings, not screenshots: every fill is a class that resolves to a
  `--dev-*` token in `styles.css`, which is what lets one file be a light
  phone on the light site and a dark one on the dark. And nothing in them is
  real — the example account is `sam-dev/orchard`, the recents are made up.
  A real handle, repo or chat title in an illustration is somebody's data
  published on a public page.
- **The tools share one palette; the thing you shipped does not.** Claude and
  GitHub are both `--dev-*`, because they are two halves of one workflow and
  should read that way. `deployed.svg` is `--app-*` — a teal header, coloured
  tiles, status pills — because a reader has to see it is not a third tool
  before reading a word of the caption. Same rule underneath: no colour in
  the SVG, only classes.
- **Every screen says which app it is.** `SCREEN_APPS` in
  `src/content/screens.ts` maps the drawing to `Claude`, `GitHub` or
  `Browser`, and `screens.ts` puts that name and its mark *above* the phone.
  Above rather than on it: a chip drawn inside the frame is one more piece of
  interface a reader has to decide is real. Add a screen without an entry
  there and it silently loses its label.
- **One scroll, one axis.** No tabs, no carousels, nothing that scrolls
  sideways. A tab strip hides two thirds of a page behind a control the
  reader has to know to press, and a horizontal scroller hides the rest
  behind a gesture nobody makes with a mouse — and both of them read as
  "finished" to someone who never pressed anything. Sequences are grids;
  alternatives are `.chapter` blocks stacked under their own `<h3>`. The
  section rail is how you get somewhere quickly, and it is the only
  navigation.
- **The page is built to be scanned.** Diagrams (`.bd`, `.flow`, `.boxes`,
  `.phases`, `.rw`), tables (`.pairs`) and tight bullets carry the argument;
  prose is the connective tissue between them, not the substance. A section
  that has grown three consecutive paragraphs has a diagram missing.
- **`.bd` is a block diagram, so its nodes hold labels, not sentences.** Four
  to six words, no filenames, no code spans. It is the first thing on the
  page and it is read before the reader has any of the vocabulary, so a node
  that has to explain itself belongs in a section instead. Its nodes are not
  links: the overview is read before the reader has any of the page's
  vocabulary, and a tap out of it lands mid-page in a section whose first
  sentence assumes the four before it. It chains down the page at every width; it was a row above
  78rem while there were five nodes, and a diagram that has to reach outside
  the column the rest of the page is set in has one node too many for that
  shape. An optional step is `li.opt`: an unfilled hexagon, a dotted
  connector on both sides of it, and the tag — three sayings of the same
  thing, because the diagram is scanned three different ways.
- **A tap ring is named by the step, not drawn into the picture.** The same
  `open-app.svg` appears in both workflows, and a screen used to illustrate
  rather than instruct gets no ring at all — so the box lives in `data-tap`
  on the placeholder, in the drawing's own viewBox units. A malformed one
  draws nothing: a ring in the wrong place points at the wrong control with
  full confidence, which is worse than no ring.
- **One runtime dependency, and it is `motion/mini`.** A boilerplate that
  arrives with a framework is a framework recommendation, and that is not what
  anybody is here for — so the entrance animations import Motion's `mini`
  build, a ~2.6kB wrapper over the Web Animations API, and nothing else. Not
  `motion`: its `animate`, `inView` and `scroll` pull a full animation engine
  behind them and cost more gzipped than the rest of the page's JavaScript
  put together. `observe.ts` is the twenty lines of `inView` and `scroll` this
  site actually uses. Check the built size before adding the second import.
- **Dark mode is `prefers-color-scheme`, with no toggle and no stored
  preference.** Every colour is a token defined on `:root` and redefined once
  in the media query — never a colour whose only definition is inside it.
