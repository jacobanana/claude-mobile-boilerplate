// Fill every `[data-file]` placeholder in index.html with the real file.
//
// The placeholder carries the repo path and, optionally, the anchors of an
// excerpt:
//
//   <div class="code" data-file="scripts/checks.sh"></div>
//   <div class="code" data-file="scripts/start_app.sh"
//        data-from="prepare() {" data-to="^}"></div>
//
// An unknown path is rendered as a visible error rather than an empty block:
// a documentation site that silently omits the thing it is documenting looks
// finished, and this one is checked by screenshot.

import { FILES, slice } from './content/files';
import { escapeHtml, highlight, langFor, type Lang } from './highlight';

export function mountCodeBlocks(root: ParentNode = document): void {
  for (const el of root.querySelectorAll<HTMLElement>('[data-file]')) {
    const path = el.dataset.file ?? '';
    const source = FILES[path];

    if (source === undefined) {
      el.innerHTML = `<p class="code-error">Missing file: ${escapeHtml(path)}</p>`;
      continue;
    }

    const body = slice(source, el.dataset.from, el.dataset.to).replace(/\s+$/, '');
    const lang = (el.dataset.lang as Lang | undefined) ?? langFor(path);
    const excerpt = Boolean(el.dataset.from || el.dataset.to);

    el.innerHTML = `
      <div class="code-head">
        <span class="code-path">${escapeHtml(path)}</span>
        ${excerpt ? '<span class="code-tag">excerpt</span>' : ''}
      </div>
      <pre><code class="lang-${lang}">${highlight(body, lang)}</code></pre>
    `;
  }

  // Blocks written inline in index.html — a sample issue body, a shell
  // command — carry a language but no path.
  for (const el of root.querySelectorAll<HTMLElement>('pre[data-lang]')) {
    const lang = el.dataset.lang as Lang;
    const code = el.querySelector('code');
    if (!code || code.dataset.done) continue;
    code.innerHTML = highlight(code.textContent ?? '', lang);
    code.dataset.done = 'true';
  }
}
