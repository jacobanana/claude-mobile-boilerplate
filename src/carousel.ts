// The workflow preview: a strip of phone screens you swipe through.
//
// The markup in index.html is already useful with no JavaScript at all — an
// overflowing row of screens with captions, which a touch device scrolls and
// snaps on its own. Everything below is the enhancement: arrows for a mouse,
// dots for where you are, arrow keys for a keyboard, and a counter. They are
// built here rather than written in the page so that a reader without them
// never meets a dead button.

/**
 * The frame whose centre is nearest `centre`.
 *
 * Which frame is "current" is decided by measurement rather than by counting
 * clicks: a swipe, a trackpad flick and a jump to a dot all move the same
 * scroller, and only the scroll position knows where they landed.
 */
export function nearestIndex(centre: number, centres: number[]): number {
  let best = 0;
  let bestGap = Infinity;
  for (const [i, c] of centres.entries()) {
    const gap = Math.abs(c - centre);
    if (gap < bestGap) {
      bestGap = gap;
      best = i;
    }
  }
  return best;
}

/**
 * Move `delta` frames without falling off either end.
 *
 * Clamped rather than wrapped: the strip is a sequence of steps in a
 * workflow, and a "next" that silently returns to step one after step seven
 * is the kind of thing a reader reads as a bug in the page.
 */
export function stepIndex(current: number, delta: number, count: number): number {
  return Math.min(Math.max(current + delta, 0), Math.max(count - 1, 0));
}

export function mountCarousels(root: ParentNode = document): void {
  for (const el of root.querySelectorAll<HTMLElement>('[data-carousel]')) mount(el);
}

function mount(carousel: HTMLElement): void {
  const track = carousel.querySelector<HTMLElement>('[data-track]');
  const frames = [...carousel.querySelectorAll<HTMLElement>('[data-frame]')];
  if (!track || frames.length < 2) return;

  const prev = control('prev', 'Previous screen');
  const next = control('next', 'Next screen');
  const dots = document.createElement('div');
  dots.className = 'dots';
  const counter = document.createElement('p');
  counter.className = 'carousel-count';

  const buttons = frames.map((frame, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'dot';
    // The caption is the label. Writing the step names here as well would put
    // the same prose in two files, and only one of them would get corrected.
    dot.setAttribute('aria-label', frame.querySelector('.frame-cap b')?.textContent?.trim() ?? `Screen ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dots.append(dot);
    return dot;
  });

  const bar = document.createElement('div');
  bar.className = 'carousel-bar';
  bar.append(prev, dots, next, counter);
  carousel.append(bar);

  track.tabIndex = 0;
  track.setAttribute('role', 'group');
  track.setAttribute('aria-roledescription', 'carousel');
  carousel.classList.add('is-enhanced');

  let active = -1;

  /** Frame centres, in the track's own scroll coordinates. */
  function centres(): number[] {
    const origin = track!.getBoundingClientRect().left - track!.scrollLeft;
    return frames.map((f) => {
      const box = f.getBoundingClientRect();
      return box.left - origin + box.width / 2;
    });
  }

  function goTo(i: number): void {
    const target = centres()[i];
    if (target === undefined) return;
    track!.scrollTo({
      left: target - track!.clientWidth / 2,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }

  function setActive(i: number): void {
    if (i === active) return;
    active = i;
    frames.forEach((f, n) => f.classList.toggle('is-active', n === i));
    buttons.forEach((b, n) => b.setAttribute('aria-current', String(n === i)));
    prev.disabled = i === 0;
    next.disabled = i === frames.length - 1;
    counter.textContent = `${i + 1} / ${frames.length}`;
  }

  function sync(): void {
    setActive(nearestIndex(track!.scrollLeft + track!.clientWidth / 2, centres()));
  }

  prev.addEventListener('click', () => goTo(stepIndex(active, -1, frames.length)));
  next.addEventListener('click', () => goTo(stepIndex(active, 1, frames.length)));

  track.addEventListener('keydown', (event) => {
    const delta = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!delta) return;
    // Otherwise the browser also scrolls the strip by a few pixels, and the
    // frame lands off its snap point.
    event.preventDefault();
    goTo(stepIndex(active, delta, frames.length));
  });

  // A scroll handler that measures on every event is how a horizontal
  // scroller starts dropping frames on a phone; one measurement per painted
  // frame is enough to keep the dots honest.
  let queued = false;
  track.addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      sync();
    });
  }, { passive: true });

  // The frames are sized in viewport units, so every resize moves the centres
  // the dots are read from.
  new ResizeObserver(sync).observe(track);
  sync();
}

function control(kind: 'prev' | 'next', label: string): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `carousel-arrow is-${kind}`;
  button.setAttribute('aria-label', label);
  // A glyph, not a character in the caption: the arrow is furniture, and a
  // screen reader gets the label above instead.
  button.innerHTML = '<span aria-hidden="true">' + (kind === 'prev' ? '‹' : '›') + '</span>';
  return button;
}
