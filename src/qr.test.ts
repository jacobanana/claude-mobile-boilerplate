import { describe, expect, it } from 'vitest';
import { encode, svg } from './qr';

/**
 * A version 1 symbol, module for module. Its provenance is a scanner: it was
 * produced by this encoder and then read back by OpenCV's QR detector, which
 * returned the URL below. A fixture written from a decoder rather than from
 * the encoder's own output is the only kind that catches a change that keeps
 * the shape and loses the meaning.
 */
const A_CO = [
  '#######...##..#######',
  '#.....#.#..#..#.....#',
  '#.###.#...###.#.###.#',
  '#.###.#.......#.###.#',
  '#.###.#.#####.#.###.#',
  '#.....#...##..#.....#',
  '#######.#.#.#.#######',
  '.....................',
  '#.#.#.#.....#...#..#.',
  '.#.###..##.#..###...#',
  '#.#.#.#.#..#.#..#.###',
  '.#...#.#.#.##...#..#.',
  '#######.##.#...#.#...',
  '........#..#.#.##..##',
  '#######.....###.#.###',
  '#.....#.....##.##..#.',
  '#.###.#.##.#.....#.#.',
  '#.###.#...###.#.##.#.',
  '#.###.#.#.###...#.#.#',
  '#.....#...#.#...#..#.',
  '#######.##..#...##.##',
];

const draw = (text: string): string[] =>
  encode(text).map((row) => row.map((dark) => (dark ? '#' : '.')).join(''));

describe('encode', () => {
  it('draws a symbol a scanner has already read back', () => {
    expect(draw('https://a.co')).toEqual(A_CO);
  });

  it('grows a version at a time, and only as far as the payload needs', () => {
    // Byte capacity at level M: 14 bytes at version 1, 26 at version 2.
    expect(encode('x'.repeat(14))).toHaveLength(21);
    expect(encode('x'.repeat(15))).toHaveLength(25);
    expect(encode('x'.repeat(26))).toHaveLength(25);
    expect(encode('x'.repeat(27))).toHaveLength(29);
    expect(encode('x'.repeat(180))).toHaveLength(53);
  });

  it('counts the payload in bytes, not characters', () => {
    // Fourteen characters, but sixteen bytes once encoded — a symbol sized
    // from `length` would be a version too small and silently truncate.
    expect(encode('xxxxxxxxxxxxéé')).toHaveLength(25);
  });

  it('refuses a payload past the largest version it can draw', () => {
    expect(() => encode('x'.repeat(181))).toThrow(/version 9/);
  });

  it('puts a finder in three corners and not the fourth', () => {
    const rows = draw('https://jacobanana.github.io/claude-mobile-boilerplate/');
    const last = rows.length - 1;
    const corner = (r: number, c: number): string =>
      rows.slice(r, r + 7).map((row) => row.slice(c, c + 7)).join('\n');
    const finder = ['#######', '#.....#', '#.###.#', '#.###.#', '#.###.#', '#.....#', '#######'].join('\n');
    expect(corner(0, 0)).toBe(finder);
    expect(corner(0, last - 6)).toBe(finder);
    expect(corner(last - 6, 0)).toBe(finder);
    expect(corner(last - 6, last - 6)).not.toBe(finder);
  });

  it('runs the timing patterns between the finders', () => {
    const rows = draw('https://a.co');
    const row = rows[6] as string;
    for (let i = 8; i < rows.length - 8; i++) {
      expect(row[i]).toBe(i % 2 === 0 ? '#' : '.');
      expect((rows[i] as string)[6]).toBe(i % 2 === 0 ? '#' : '.');
    }
  });

  it('is a function of the text and nothing else', () => {
    expect(draw('https://a.co')).toEqual(draw('https://a.co'));
  });
});

describe('svg', () => {
  it('surrounds the symbol with the quiet zone a scanner looks for', () => {
    // 21 modules of version 1, plus four light ones on all four sides.
    expect(svg('https://a.co')).toContain('viewBox="0 0 29 29"');
    expect(svg('https://a.co', 0)).toContain('viewBox="0 0 21 21"');
  });

  it('carries classes rather than colours, and a field behind the ink', () => {
    const out = svg('https://a.co');
    expect(out).toContain('class="qr-field"');
    expect(out).toContain('class="qr-ink"');
    expect(out).not.toMatch(/#[0-9a-f]{3,6}\b/i);
    expect(out.indexOf('qr-field')).toBeLessThan(out.indexOf('qr-ink'));
  });

  it('merges each run of dark modules into one path segment', () => {
    // The top-left finder's first row is seven modules wide, offset by the
    // quiet zone; a rect per module would be a thousand elements.
    expect(svg('https://a.co')).toContain('M4 4h7v1h-7z');
  });
});
