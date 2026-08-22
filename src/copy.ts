// Copy-to-clipboard on every code block.
//
// The page exists to be copied out of — half of it is files somebody is about
// to put in their own repo — so the button is not a flourish.

export function mountCopyButtons(root: ParentNode = document): void {
  // `pre.plain` as well as `.code`: the commands and the setup prompt are
  // written inline in the markup rather than read from a file, and they are
  // the blocks most likely to be copied on a phone — where selecting the text
  // by hand is the reason somebody gives up.
  for (const block of root.querySelectorAll<HTMLElement>('.code, pre.plain')) {
    const pre = block.matches('pre') ? block : block.querySelector('pre');
    if (!pre) continue;
    // The `code` child, not the `pre`: on a plain block the button has no
    // header to live in and is appended to the `pre` itself, so reading the
    // `pre` would copy the word "Copy" along with the command.
    const source = pre.querySelector('code') ?? pre;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy';
    button.textContent = 'Copy';
    // The screenshot script needs a stable handle to photograph the copied
    // state; the class is for styling and may change.
    button.dataset.copy = '';
    button.addEventListener('click', () => void copy(source.innerText, button));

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
