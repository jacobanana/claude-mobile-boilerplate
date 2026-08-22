// Fill every `[data-screen]` placeholder in index.html with its illustration.
//
//   <div class="screen" data-screen="merge"></div>
//
// Same contract as the code blocks: an unknown name renders as a visible
// error rather than an empty box, because a hole in a picture gallery is
// indistinguishable from a picture that has not loaded yet.

import { SCREENS } from './content/screens';
import { escapeHtml } from './highlight';

export function mountScreens(root: ParentNode = document): void {
  for (const el of root.querySelectorAll<HTMLElement>('[data-screen]')) {
    const name = el.dataset.screen ?? '';
    const svg = SCREENS[name];
    el.innerHTML = svg ?? `<p class="code-error">Missing screen: ${escapeHtml(name)}</p>`;
  }
}
