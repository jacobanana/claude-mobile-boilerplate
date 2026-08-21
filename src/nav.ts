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
      if (current) keepInView(links.get(current.id) ?? []);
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
