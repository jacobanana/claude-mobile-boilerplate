import { describe, expect, it } from 'vitest';
import { FILES, slice } from './files';

const SOURCE = [
  '#!/usr/bin/env bash',
  'set -uo pipefail',
  '',
  'prepare() {',
  '  npm install',
  '  touch .dev/prepared',
  '}',
  '',
  'prepare',
].join('\n');

describe('slice', () => {
  it('returns the whole file when no anchors are given', () => {
    expect(slice(SOURCE)).toBe(SOURCE);
  });

  it('takes both anchor lines, inclusive', () => {
    expect(slice(SOURCE, 'prepare() {', '}')).toBe(
      ['prepare() {', '  npm install', '  touch .dev/prepared', '}'].join('\n'),
    );
  });

  it('runs to the end of the file when only a start anchor is given', () => {
    expect(slice(SOURCE, 'prepare() {')).toBe(
      ['prepare() {', '  npm install', '  touch .dev/prepared', '}', '', 'prepare'].join('\n'),
    );
  });

  it('strips the common indentation of an excerpt', () => {
    expect(slice(SOURCE, '  npm install', '  touch')).toBe(
      ['npm install', 'touch .dev/prepared'].join('\n'),
    );
  });

  it('falls back to the whole file when an anchor no longer exists', () => {
    // Showing too much is noticed; silently showing nothing is not.
    expect(slice(SOURCE, 'renamed_function() {')).toBe(SOURCE);
  });

  it('anchors to the start of the line when the anchor begins with ^', () => {
    // The reason it exists: `}` closing a function sits at column 0, and the
    // indented `}` four lines above it would otherwise win.
    expect(slice(SOURCE, 'prepare() {', '^}')).toBe(
      ['prepare() {', '  npm install', '  touch .dev/prepared', '}'].join('\n'),
    );
    const nested = ['f() {', '  if x; then', '    }', '  fi', '}'].join('\n');
    expect(slice(nested, 'f() {', '^}')).toBe(nested);
    expect(slice(nested, 'f() {', '}')).toBe(['f() {', '  if x; then', '    }'].join('\n'));
  });

  it('matches the FIRST line containing the anchor after the start', () => {
    const repeated = ['a', 'stop', 'b', 'stop'].join('\n');
    expect(slice(repeated, 'a', 'stop')).toBe(['a', 'stop'].join('\n'));
  });
});

describe('FILES', () => {
  it('resolved every ?raw import to real content', () => {
    // A renamed file breaks the build, but a file that resolves to an empty
    // string would render as an empty block nobody looks twice at.
    for (const [path, source] of Object.entries(FILES)) {
      expect(source, path).toBeTypeOf('string');
      expect(source.trim().length, path).toBeGreaterThan(0);
    }
  });

  it('reads the real scripts, not a copy of them', () => {
    expect(FILES['scripts/checks.sh']).toContain('Silence is the pass');
    expect(FILES['Makefile']).toContain('.DEFAULT_GOAL := help');
  });
});
