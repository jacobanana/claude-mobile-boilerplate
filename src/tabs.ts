// The tabbed panels: two ways into the same loop, three skills at three
// moments. Same bargain as the carousel — the markup in index.html is already
// readable with no JavaScript at all, because every panel is just a heading
// and its content, stacked. Everything below is the enhancement: one panel at
// a time, a row of buttons, and the arrow keys ARIA asks for.
//
//   <div class="tabs" data-tabs="workflows" aria-label="Workflows">
//     <div class="tab-panel" data-tab="From chat"> <h3>…</h3> … </div>
//     <div class="tab-panel" data-tab="From an issue"> <h3>…</h3> … </div>
//   </div>
//
// `data-tab` is the short label on the button; the panel keeps its own <h3>,
// because that is the version a reader without the script gets.

/**
 * A label reduced to something usable in an `id`.
 *
 * The ids matter: `aria-controls` and `aria-labelledby` pair a button with
 * its panel by id, and a duplicate id would silently point two buttons at one
 * panel. Hence the group name in front of it at the call site.
 */
export function slug(label: string): string {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Move `delta` tabs, wrapping at both ends.
 *
 * Wrapped, unlike the carousel's `stepIndex`: a tab strip is a ring of
 * alternatives with no first or last step to fall off, and wrapping is what
 * the ARIA tabs pattern specifies for the arrow keys.
 */
export function wrapIndex(current: number, delta: number, count: number): number {
  if (count < 1) return 0;
  return (((current + delta) % count) + count) % count;
}

export function mountTabs(root: ParentNode = document): void {
  for (const el of root.querySelectorAll<HTMLElement>('[data-tabs]')) mount(el);
}

function mount(group: HTMLElement): void {
  const panels = [...group.querySelectorAll<HTMLElement>('[data-tab]')]
    // Only this group's panels. A nested tab group inside a panel would
    // otherwise have its panels claimed by the outer strip as well.
    .filter((p) => p.closest('[data-tabs]') === group);
  if (panels.length < 2) return;

  const name = group.dataset.tabs || 'tabs';
  const list = document.createElement('div');
  list.className = 'tablist';
  list.setAttribute('role', 'tablist');
  const label = group.getAttribute('aria-label');
  if (label) list.setAttribute('aria-label', label);

  const buttons = panels.map((panel, i) => {
    const text = panel.dataset.tab || `Tab ${i + 1}`;
    const id = `${name}-${slug(text)}`;

    panel.id = `panel-${id}`;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', `tab-${id}`);
    panel.tabIndex = 0;

    const button = document.createElement('button');
    button.type = 'button';
    button.id = `tab-${id}`;
    button.className = 'tab';
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', panel.id);
    button.textContent = text;
    button.addEventListener('click', () => select(i));
    list.append(button);
    return button;
  });

  group.prepend(list);
  group.classList.add('is-enhanced');

  function select(i: number, focus = false): void {
    panels.forEach((p, n) => { p.hidden = n !== i; });
    buttons.forEach((b, n) => {
      b.setAttribute('aria-selected', String(n === i));
      // Roving tabindex: one Tab press moves through the strip, not through
      // every alternative in it.
      b.tabIndex = n === i ? 0 : -1;
    });
    if (focus) buttons[i]?.focus();
  }

  list.addEventListener('keydown', (event) => {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
    const current = buttons.findIndex((b) => b.getAttribute('aria-selected') === 'true');
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      select(event.key === 'Home' ? 0 : buttons.length - 1, true);
      return;
    }
    const delta = keys[event.key];
    if (!delta) return;
    // Otherwise the arrow also scrolls the strip, and the button that just
    // took focus is the one off the edge.
    event.preventDefault();
    select(wrapIndex(current, delta, buttons.length), true);
  });

  select(0);
}
