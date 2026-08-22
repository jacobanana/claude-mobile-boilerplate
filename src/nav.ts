// Table of contents, scrollspy, and the mobile section strip.
//
// Built from the document rather than from a hand-kept list: every
// `<section id>` with an `<h2>` becomes an entry, in document order. Add a
// section to index.html and it appears here; there is no second place to
// remember. The corollary is in CLAUDE.md — a section shaped differently is
// silently omitted.
//
// There are two `[data-toc]` containers, because the same list is a
// horizontal strip under the header on a phone and a vertical rail beside the
// prose on a desktop, and one element cannot be in two places in the DOM.
// Both are filled, and both are kept current.

import { animate } from 'motion/mini';
import { onScrollProgress } from './observe';

export function mountNav(root: ParentNode = document): void {
  trackMastheadHeight();

  const containers = [...root.querySelectorAll<HTMLElement>('[data-toc]')];
  const sections = [...root.querySelectorAll<HTMLElement>('section[id] > h2')]
    .map((h) => h.parentElement as HTMLElement);
  if (!containers.length || !sections.length) return;

  const links = new Map<string, HTMLAnchorElement[]>();

  for (const section of sections) {
    const heading = section.querySelector('h2');
    // data-short lets a long heading keep its length in the page and still fit
    // in a 390px-wide strip.
    const label = heading?.dataset.short ?? heading?.textContent ?? section.id;
    const forSection: HTMLAnchorElement[] = [];
    for (const container of containers) {
      const a = document.createElement('a');
      a.href = `#${section.id}`;
      a.textContent = label;
      container.append(a);
      forSection.push(a);
    }
    links.set(section.id, forSection);
  }

  // The rail furniture goes in after the links, because both pieces are
  // positioned against them: the fill spans the list, and the marker is sized
  // from whichever link is current.
  const markers = new Map<HTMLElement, HTMLElement>();
  const fills: Array<[HTMLElement, string]> = [];
  for (const container of containers) {
    container.classList.add('has-rail');
    const fill = document.createElement('div');
    fill.className = 'toc-fill';
    const marker = document.createElement('div');
    marker.className = 'toc-marker';
    container.prepend(marker, fill);
    markers.set(container, marker);

    // Bound to the document's own scroll progress rather than to which
    // section is current: the current section changes in steps, and a bar
    // that jumps in eight steps reads as broken rather than as progress.
    // The axis follows the shape — the rail runs down the page, the phone
    // strip runs across it.
    const axis = container.dataset.toc === 'rail' ? 'scaleY' : 'scaleX';
    fill.style.transform = `${axis}(0)`;
    fills.push([fill, axis]);
  }

  // Written straight to the style rather than animated: the value already
  // comes from the scroll position, so easing it would only mean the bar
  // lagging behind the thumb that is dragging it.
  onScrollProgress((progress) => {
    for (const [fill, axis] of fills) fill.style.transform = `${axis}(${progress})`;
  });

  // A scroll listener recomputing positions on every frame is the classic way
  // to make a long documentation page feel heavy on a phone.
  // IntersectionObserver hands us the answer instead.
  //
  // The top margin is negative by the height of the sticky masthead, so a
  // section counts as current when it reaches the masthead rather than when
  // it reaches the top of a viewport the masthead is covering.
  const visible = new Set<string>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const id = (entry.target as HTMLElement).id;
        if (entry.isIntersecting) visible.add(id); else visible.delete(id);
      }
      // The topmost visible section wins, so scrolling up marks the section
      // being scrolled into rather than the one being left.
      const current = sections.find((s) => visible.has(s.id));
      for (const [id, anchors] of links) {
        for (const a of anchors) a.classList.toggle('is-current', id === current?.id);
      }
      if (current) {
        keepInView(links.get(current.id) ?? []);
        for (const a of links.get(current.id) ?? []) moveMarker(a, markers);
      }
    },
    { rootMargin: `-${headerOffset()}px 0px -60% 0px`, threshold: 0 },
  );
  for (const section of sections) observer.observe(section);
}

/**
 * Publish the masthead's real height as `--masthead-h`, for the
 * `scroll-margin-top` that keeps an anchored heading out from under it.
 *
 * Measured rather than declared: on a phone the masthead is the bar plus the
 * section strip beneath it, on a desktop it is the bar alone, and the strip's
 * height depends on the font the reader actually got. A separate variable
 * from `--header-h` on purpose — that one *sets* the bar's height, so writing
 * a measurement back into it would be a feedback loop.
 */
function trackMastheadHeight(): void {
  const masthead = document.querySelector<HTMLElement>('.masthead');
  if (!masthead) return;
  const publish = () => {
    document.documentElement.style.setProperty('--masthead-h', `${Math.round(masthead.offsetHeight)}px`);
  };
  publish();
  new ResizeObserver(publish).observe(masthead);
}

function headerOffset(): number {
  const masthead = document.querySelector<HTMLElement>('.masthead');
  return masthead ? Math.round(masthead.offsetHeight) : 72;
}

/**
 * Scroll the current entry into view, but only in a container that actually
 * scrolls. Calling this on the desktop rail — which is sticky and fully
 * visible — would ask the browser to scroll the page instead, and the page
 * would fight the reader.
 */
function keepInView(anchors: HTMLAnchorElement[]): void {
  for (const a of anchors) {
    const container = a.parentElement;
    if (!container) continue;
    if (container.scrollWidth > container.clientWidth + 1) {
      a.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }
}

/**
 * Slide the marker onto the current entry.
 *
 * Measured from the link rather than tracked as an index, because the two
 * containers hold the same list at different sizes and the phone strip
 * scrolls under its own marker. `offsetTop` / `offsetLeft` are relative to
 * the positioned container, which is what makes that work while it scrolls.
 *
 * Reduced motion gets the marker placed, not moved: the point of it is
 * knowing where you are, and that survives losing the slide.
 */
function moveMarker(link: HTMLAnchorElement, markers: Map<HTMLElement, HTMLElement>): void {
  const container = link.parentElement;
  if (!container) return;
  const marker = markers.get(container);
  if (!marker) return;

  // Only one of the two containers is on screen at a time — the strip is
  // display:none above 60rem, the rail below it — and the hidden one still
  // gets told which section is current. Animating inside it throws:
  // `commitStyles` rejects an element that is not rendered, and the
  // measurements it would animate to are all zero anyway.
  if (!link.offsetParent) return;

  const to = container.dataset.toc === 'rail'
    ? { top: `${link.offsetTop}px`, height: `${link.offsetHeight}px` }
    : { left: `${link.offsetLeft}px`, width: `${link.offsetWidth}px` };

  // The first placement is a jump, not a slide: an marker that flies in from
  // the corner of the screen on load is animating the page's arrival, which
  // nobody asked to watch.
  const first = !marker.classList.contains('is-placed');
  marker.classList.add('is-placed');
  const still = first || matchMedia('(prefers-reduced-motion: reduce)').matches;

  animate(marker, to, still ? { duration: 0 } : { duration: 0.32, ease: [0.22, 1, 0.36, 1] });
}
