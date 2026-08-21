// A small syntax highlighter.
//
// Not a dependency, because the whole point of the boilerplate is that it
// arrives with nothing. Sixty lines of tokeniser colour five languages well
// enough to read on a phone, which is the entire requirement.
//
// Pure and total: every input produces escaped HTML, and an unknown language
// degrades to escaped plain text rather than throwing. It is the one part of
// this site with logic worth a unit test, and the reason `npm test` exists.

export type Lang = 'bash' | 'ts' | 'json' | 'md' | 'yaml' | 'make' | 'text';

interface Rule {
  /** CSS class suffix: tok-<type>. */
  type: string;
  /** Must be sticky (`y`); anchored matching is what drives the scanner. */
  re: RegExp;
}

const QUOTED = String.raw`"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'`;

const RULES: Record<Exclude<Lang, 'text'>, Rule[]> = {
  bash: [
    { type: 'comment', re: /#[^\n]*/y },
    { type: 'string', re: new RegExp(QUOTED, 'y') },
    { type: 'var', re: /\$\{[^}]*\}|\$[A-Za-z_][A-Za-z0-9_]*|\$[0-9@*#?!]/y },
    {
      type: 'keyword',
      re: /\b(?:if|then|else|elif|fi|for|while|until|do|done|case|esac|in|function|return|exit|local|export|set|shift|source|trap)\b/y,
    },
    { type: 'builtin', re: /\b(?:echo|cd|mkdir|rm|cat|printf|grep|sed|command|kill|touch|npm|npx|node|git|bash|curl|jq|flock|nohup|setsid|make)\b/y },
  ],
  ts: [
    { type: 'comment', re: /\/\/[^\n]*|\/\*[\s\S]*?\*\//y },
    { type: 'string', re: new RegExp(String.raw`\`(?:\\.|[^\`\\])*\`|` + QUOTED, 'y') },
    { type: 'number', re: /\b\d[\d_]*(?:\.\d+)?\b/y },
    {
      type: 'keyword',
      re: /\b(?:import|export|from|default|const|let|var|function|return|if|else|for|of|in|while|new|class|extends|implements|interface|type|as|await|async|void|this|typeof|instanceof|throw|try|catch|finally|satisfies)\b/y,
    },
    { type: 'literal', re: /\b(?:true|false|null|undefined)\b/y },
  ],
  json: [
    { type: 'key', re: /"(?:\\.|[^"\\])*"(?=\s*:)/y },
    { type: 'string', re: /"(?:\\.|[^"\\])*"/y },
    { type: 'number', re: /-?\b\d+(?:\.\d+)?\b/y },
    { type: 'literal', re: /\b(?:true|false|null)\b/y },
  ],
  md: [
    { type: 'comment', re: /<!--[\s\S]*?-->/y },
    { type: 'heading', re: /^#{1,6} [^\n]*/my },
    { type: 'fence', re: /^```[^\n]*/my },
    { type: 'check', re: /^[ \t]*- \[[ xX]\]/my },
    { type: 'strong', re: /\*\*(?:[^*]|\*(?!\*))+\*\*/y },
    { type: 'ref', re: /#\d+/y },
    { type: 'code', re: /`[^`\n]+`/y },
  ],
  yaml: [
    { type: 'comment', re: /#[^\n]*/y },
    { type: 'key', re: /^[ \t]*(?:- )?[A-Za-z_][\w.-]*(?=:)/my },
    { type: 'string', re: new RegExp(QUOTED, 'y') },
    { type: 'var', re: /\$\{\{[^}]*\}\}/y },
    { type: 'literal', re: /\b(?:true|false|null)\b/y },
  ],
  make: [
    { type: 'comment', re: /#[^\n]*/y },
    { type: 'target', re: /^[A-Za-z_][\w.-]*(?=:)/my },
    { type: 'var', re: /\$\([^)]*\)|\$\{[^}]*\}/y },
    { type: 'string', re: new RegExp(QUOTED, 'y') },
  ],
};

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"]/g, (c) => ESCAPES[c] ?? c);
}

/** Infer a language from a repo path. Unknown extensions read as plain text. */
export function langFor(path: string): Lang {
  if (/(^|\/)Makefile$/.test(path)) return 'make';
  const ext = path.slice(path.lastIndexOf('.') + 1);
  switch (ext) {
    case 'sh': return 'bash';
    case 'ts': case 'mjs': case 'js': return 'ts';
    case 'json': return 'json';
    case 'md': return 'md';
    case 'yml': case 'yaml': return 'yaml';
    case 'webmanifest': return 'json';
    default: return 'text';
  }
}

/**
 * Escaped HTML with `<span class="tok-…">` around what the rules match.
 *
 * The scanner walks the source once. At each position the rules are tried in
 * order and the first to match wins, which is why `comment` is first in every
 * list — a `#` inside a string is a string, and a quote inside a comment is a
 * comment, and only ordering decides that.
 */
export function highlight(source: string, lang: Lang): string {
  const rules = lang === 'text' ? [] : RULES[lang];
  if (!rules.length) return escapeHtml(source);

  let out = '';
  let plain = '';
  let i = 0;

  while (i < source.length) {
    let matched = false;
    for (const rule of rules) {
      rule.re.lastIndex = i;
      const m = rule.re.exec(source);
      if (m && m[0].length > 0) {
        if (plain) { out += escapeHtml(plain); plain = ''; }
        out += `<span class="tok-${rule.type}">${escapeHtml(m[0])}</span>`;
        i += m[0].length;
        matched = true;
        break;
      }
    }
    if (!matched) {
      // Accumulate unmatched characters so plain runs are escaped in one go
      // rather than one string concatenation per character.
      plain += source[i];
      i += 1;
    }
  }
  if (plain) out += escapeHtml(plain);
  return out;
}
