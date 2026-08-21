// Copy-to-clipboard on every code block.
//
// The page exists to be copied out of — half of it is files somebody is about
// to put in their own repo — so the button is not a flourish.

export function mountCopyButtons(root: ParentNode = document): void {
  for (const block of root.querySelectorAll<HTMLElement>('.code')) {
    const pre = block.querySelector('pre');
    if (!pre) continue;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy';
    button.textContent = 'Copy';
    // The screenshot script needs a stable handle to photograph the copied
    // state; the class is for styling and may change.
    button.dataset.copy = '';
    button.addEventListener('click', () => void copy(pre.innerText, button));

    (block.querySelector('.code-head') ?? block).append(button);
  }
}

async function copy(text: string, button: HTMLButtonElement): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    flash(button, 'Copied');
  } catch {
    // Insecure origin, or permission refused. Say so rather than flashing a
    // success the clipboard did not receive.
    flash(button, 'Press ⌘C');
  }
}

function flash(button: HTMLButtonElement, message: string): void {
  const original = 'Copy';
  button.textContent = message;
  button.classList.add('is-done');
  setTimeout(() => {
    button.textContent = original;
    button.classList.remove('is-done');
  }, 1600);
}
