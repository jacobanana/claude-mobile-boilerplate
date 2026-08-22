// Fill every `[data-diagram]` placeholder in index.html with its drawing.
//
//   <div class="diagram" data-diagram="system"></div>
//
// Inlined rather than referenced with `<img>`, for the same reason the phone
// screens are: an inline SVG inherits the page's custom properties, so one
// file is a light diagram on the light site and a dark one on the dark.
//
// Same contract as the screens and the code blocks: an unknown name renders a
// visible error rather than an empty box, because a hole where a picture goes
// is indistinguishable from a picture that has not loaded yet.

import { DIAGRAMS } from './content/diagrams';
import { escapeHtml } from './highlight';

export function mountDiagrams(root: ParentNode = document): void {
  for (const el of root.querySelectorAll<HTMLElement>('[data-diagram]')) {
    const name = el.dataset.diagram ?? '';
    const svg = DIAGRAMS[name];
    el.innerHTML = svg === undefined
      ? `<p class="code-error">Missing diagram: ${escapeHtml(name)}</p>`
      : svg;
  }
}
