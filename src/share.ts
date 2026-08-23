// The share sheet: this page as a QR, full screen, from the masthead.
//
// The whole site is about the gap between a phone and a repository, and this
// is the smallest one of those: the page is open on a laptop and the person
// who should read it is holding a phone. Typing the address out is the step
// that does not happen.
//
// The code is drawn from `location`, not from a URL written down here. A
// constant would be a second copy of the address — right until the site moves
// or somebody forks it, at which point every reader is sent to the original.

import { svg } from './qr';

export function mountShare(root: ParentNode = document): void {
  const button = root.querySelector<HTMLElement>('[data-share]');
  const sheet = root.querySelector<HTMLDialogElement>('[data-share-sheet]');
  const code = sheet?.querySelector<HTMLElement>('[data-share-qr]');
  const label = sheet?.querySelector<HTMLElement>('[data-share-url]');
  if (!button || !sheet || !code || !label) return;

  // The page, not the section: `href` carries whatever fragment the reader
  // has scrolled past, and a QR that lands somebody in the middle of the
  // page is a worse link than the one they asked to share.
  const url = `${location.origin}${location.pathname}`;

  button.addEventListener('click', () => {
    // Drawn on the first open rather than at load: a version 4 symbol is a
    // few hundred Reed-Solomon multiplications, and most readers never press
    // this.
    if (!code.firstChild) {
      code.innerHTML = svg(url);
      label.textContent = url;
    }
    sheet.showModal();
  });

  // Escape and the close button are the dialog's own; this is the backdrop.
  // The click lands on the dialog element itself only when it fell outside
  // the panel, because the panel is a child that stops it going further.
  sheet.addEventListener('click', (event) => {
    if (event.target === sheet) sheet.close();
  });

  for (const close of sheet.querySelectorAll('[data-share-close]')) {
    close.addEventListener('click', () => sheet.close());
  }
}
