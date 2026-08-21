import { describe, expect, it } from 'vitest';
import { escapeHtml, highlight, langFor } from './highlight';

describe('escapeHtml', () => {
  it('escapes the four characters that can end an attribute or a tag', () => {
    expect(escapeHtml('<a href="x">&</a>')).toBe(
      '&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;',
    );
  });
});

describe('langFor', () => {
  it('reads the extension', () => {
    expect(langFor('scripts/checks.sh')).toBe('bash');
    expect(langFor('vite.config.ts')).toBe('ts');
    expect(langFor('.claude/settings.json')).toBe('json');
    expect(langFor('.github/workflows/pages.yml')).toBe('yaml');
    expect(langFor('CLAUDE.md')).toBe('md');
  });

  it('knows the one file named after itself', () => {
    expect(langFor('Makefile')).toBe('make');
    expect(langFor('template/Makefile')).toBe('make');
  });

  it('falls back to plain text rather than guessing', () => {
    expect(langFor('LICENSE')).toBe('text');
    expect(langFor('data.parquet')).toBe('text');
  });
});

describe('highlight', () => {
  it('escapes plain text under an unknown language', () => {
    expect(highlight('a < b && c', 'text')).toBe('a &lt; b &amp;&amp; c');
  });

  it('escapes inside a token too', () => {
    // The token wrapper must never be a way to smuggle markup onto the page.
    expect(highlight('# <script>', 'bash')).toContain('&lt;script&gt;');
    expect(highlight('# <script>', 'bash')).not.toContain('<script>');
  });

  it('marks a shell comment', () => {
    expect(highlight('# why', 'bash')).toBe('<span class="tok-comment"># why</span>');
  });

  it('reads a # inside a string as part of the string, not a comment', () => {
    // Rule order is the whole mechanism; this is the test that pins it.
    const out = highlight('echo "a # b"', 'bash');
    expect(out).toContain('<span class="tok-string">&quot;a # b&quot;</span>');
    expect(out).not.toContain('tok-comment');
  });

  it('reads a quote inside a comment as part of the comment', () => {
    const out = highlight("# don't", 'bash');
    expect(out).toBe(`<span class="tok-comment"># don't</span>`);
  });

  it('separates a JSON key from a JSON string value', () => {
    const out = highlight('{"a": "b"}', 'json');
    expect(out).toContain('<span class="tok-key">&quot;a&quot;</span>');
    expect(out).toContain('<span class="tok-string">&quot;b&quot;</span>');
  });

  it('marks markdown headings, checkboxes and issue refs', () => {
    const out = highlight('## Phases\n- [x] #355 — done', 'md');
    expect(out).toContain('tok-heading');
    expect(out).toContain('tok-check');
    expect(out).toContain('<span class="tok-ref">#355</span>');
  });

  it('loses nothing: the text of the output is the input', () => {
    const source = 'set -uo pipefail\n# a comment\necho "$HOME" # trailing\n';
    const text = highlight(source, 'bash')
      .replace(/<[^>]+>/g, '')
      .replace(/&quot;/g, '"')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&');
    expect(text).toBe(source);
  });

  it('handles an empty source', () => {
    expect(highlight('', 'bash')).toBe('');
  });
});
