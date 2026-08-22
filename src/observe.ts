// The two scroll observers the page needs, which are the two Motion helpers
// it does not import.
//
// `inView` and `scroll` only exist in Motion's full build, and reaching for
// them pulls its whole animation engine in behind them — 36kB gzipped to
// decide when a heading has arrived, on a site whose entire point is that it
// ships almost nothing. Both are thin wrappers over platform APIs, so they
// are written out here and the dependency stays at `motion/mini`.

/**
 * How far up from the bottom of the viewport the trigger line sits.
 *
 * A line rather than a fraction of the element. A fraction reads the same on
 * a caption and on a table taller than the window — but 15% of that table is
 * three hundred pixels, so the reader watches an empty rectangle scroll up
 * before it decides to arrive. Against a line, everything starts when its
 * first edge crosses, whatever size it is.
 */
const TRIGGER_LINE = '0px 0px -10% 0px';

/**
 * Run `enter` the first time `el` crosses the trigger line, then stop.
 *
 * Once, not on every entry: the reveal animates from a start state the
 * element has already left, so re-running it on the way back up the page
 * would drop the block and raise it again under a reader who was only
 * scrolling. Unobserving inside the callback is what makes it once — the
 * latch is the observer's own registration, so there is no flag to get wrong.
 */
export function onceInView(el: Element, enter: () => void): void {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      enter();
    }
  }, { rootMargin: TRIGGER_LINE });
  observer.observe(el);
}

/**
 * How far down the document the reader is, as 0…1.
 *
 * Guarded against a document no taller than the window: that makes the
 * denominator zero, and a progress bar reading NaN renders as an empty rail
 * on exactly the pages that have nothing to scroll.
 */
export function scrollProgress(): number {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  if (scrollable <= 0) return 1;
  return Math.min(Math.max(window.scrollY / scrollable, 0), 1);
}

/**
 * Call `report` with the scroll progress, now and on every scroll and resize.
 *
 * Coalesced onto the animation frame: a passive listener that writes a style
 * on every scroll event is how a long page starts dropping frames on a
 * phone, which is the one device this whole site is about.
 */
export function onScrollProgress(report: (progress: number) => void): void {
  let queued = false;
  const update = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      report(scrollProgress());
    });
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update, { passive: true });
  report(scrollProgress());
}
