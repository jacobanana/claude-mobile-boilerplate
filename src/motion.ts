// Scroll motion: things arrive as you reach them, and nothing else moves.
//
// The selectors live here rather than as attributes in index.html, because
// what animates is behaviour and index.html is prose. One list, one place to
// look when a new block should rise with the rest — or, more often, when one
// should stop.
//
// Two kinds only:
//   REVEAL   an element rises the first time it comes into view.
//   STAGGER  a container whose direct children each rise on their own, but
//            offset by their position in the row, so a grid cascades instead
//            of arriving as a wall.
//
// The entrance itself is Motion's `mini` build — a ~2.6kB wrapper over the
// Web Animations API. Its `inView` and `scroll` helpers live in the full
// build and pull the whole engine with them, which cost more than the page
// they were animating; `observe.ts` is the twenty lines of them this uses.

import { animate } from 'motion/mini';
import { onceInView } from './observe';

/** Blocks that carry the argument, and therefore earn an entrance. */
const REVEAL = [
  'section > h2',
  'section > .section-note',
  // A section's own h3 is a sub-section heading — How it works and Use it are
  // several parts long — and a chapter's heading is h3 or h4 depending on how
  // deep the chapter sits.
  'section > h3',
  '.chapter > h3',
  '.chapter > h4',
  '.pairs',
  '.rw',
  '.code-block',
  '.phases',
  '.diagram',
];

/** Containers whose children are a sequence, and should cascade. */
const STAGGER = [
  '.step-grid',
  '.bd',
  '.boxes',
  '.flow',
  '.tight',
];

const RISE = 14;
const DURATION = 0.5;
const STEP = 0.06;

/**
 * Offsets repeat every third child rather than growing with the index.
 *
 * A grid row is three wide at the widest breakpoint, so this is the cascade
 * across a row. Multiplying by the raw index instead would give the tenth
 * step of a workflow a half-second delay before it does anything, which reads
 * as the page having stalled rather than as an entrance.
 */
export function offset(index: number): number {
  return (index % 3) * STEP;
}

/**
 * The start state is set by script, never in the stylesheet.
 *
 * A CSS rule that starts these elements at `opacity: 0` hides half the page
 * for anyone whose JavaScript failed to load or was never allowed to run, and
 * the page never recovers. Setting it here means the worst case is a page
 * with no animation, which is the page as it was.
 */
export function mountMotion(root: ParentNode = document): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  for (const el of root.querySelectorAll<HTMLElement>(REVEAL.join(','))) rise(el, 0);

  for (const group of root.querySelectorAll<HTMLElement>(STAGGER.join(','))) {
    [...group.children].forEach((child, i) => rise(child as HTMLElement, offset(i)));
  }
}

function rise(el: HTMLElement, delay: number): void {
  el.style.opacity = '0';
  el.style.transform = `translateY(${RISE}px)`;

  onceInView(el, () => {
    animate(
      el,
      { opacity: [0, 1], transform: [`translateY(${RISE}px)`, 'none'] },
      { duration: DURATION, delay, ease: [0.22, 1, 0.36, 1] },
    );
  });
}
