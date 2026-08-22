// Fill every `[data-screen]` placeholder in index.html with its illustration,
// label it with the app it was drawn from, and ring the thing the caption
// tells you to tap.
//
//   <div class="screen" data-screen="merge" data-tap="11 453 280 64"></div>
//
// Same contract as the code blocks: an unknown name renders as a visible
// error rather than an empty box, because a hole in a picture gallery is
// indistinguishable from a picture that has not loaded yet.

import { APP_MARKS, SCREEN_APPS, SCREENS } from './content/screens';
import { escapeHtml } from './highlight';

export function mountScreens(root: ParentNode = document): void {
  for (const el of root.querySelectorAll<HTMLElement>('[data-screen]')) {
    const name = el.dataset.screen ?? '';
    const svg = SCREENS[name];
    el.innerHTML = svg === undefined
      ? `<p class="code-error">Missing screen: ${escapeHtml(name)}</p>`
      : withTap(svg, el.dataset.tap);
    if (svg !== undefined) label(el, name);
  }
}

/**
 * Put the app's name and mark above the phone.
 *
 * Above it rather than on it: a chip drawn inside the frame is one more piece
 * of interface a reader has to decide is real, and every other pixel in there
 * is a claim about what the app actually looks like.
 */
function label(el: HTMLElement, name: string): void {
  const app = SCREEN_APPS[name];
  const mark = app ? APP_MARKS[app] : undefined;
  if (!app || !mark) return;

  // The rest of mountScreens overwrites; the badge is a sibling, so it is the
  // one thing that would stack up on a second call.
  const existing = el.previousElementSibling;
  if (existing?.classList.contains('screen-app')) existing.remove();

  const badge = document.createElement('p');
  badge.className = 'screen-app';
  badge.dataset.app = app;
  badge.innerHTML = `${mark}<span>${escapeHtml(app)}</span>`;
  el.before(badge);
}

/**
 * The same drawing with a ring around `x y w h [rx]`, in its own viewBox
 * units — the box a thumb lands on for this step of the workflow.
 *
 * The target is named at the placeholder rather than drawn into the SVG file
 * because it belongs to the *step*, not to the picture: `open-app` is the
 * same drawing in both workflows, and a screen used to illustrate rather than
 * instruct gets no ring at all.
 *
 * A malformed or missing spec returns the drawing untouched. A ring in the
 * wrong place is worse than no ring — it points at the wrong control with
 * full confidence — so this fails to nothing rather than to a guess.
 */
export function withTap(svg: string, spec?: string): string {
  const marker = tapMarker(spec);
  return marker ? svg.replace(/<\/svg>\s*$/, `${marker}</svg>`) : svg;
}

function tapMarker(spec?: string): string {
  const n = (spec ?? '').trim().split(/\s+/).map(Number);
  if (n.length < 4 || n.length > 5 || n.some((v) => !Number.isFinite(v))) return '';

  const [x, y, w, h] = n as [number, number, number, number];
  const rx = n[4] ?? 12;
  if (w <= 0 || h <= 0) return '';

  const box = `x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"`;
  // aria-hidden, and no text: the ring repeats what the caption beside the
  // screen already says in words, and the drawing's own aria-label describes
  // the screen.
  return `<g class="s-tap" aria-hidden="true"><rect class="s-tap-halo" ${box}/><rect class="s-tap-ring" ${box}/></g>`;
}
