// A QR encoder: byte mode, error-correction level M, versions 1 through 9.
//
// Not a dependency. The page ships exactly one runtime dependency on purpose
// — motion/mini, ~2.6kB — and the QR libraries on npm are several times that
// for one drawing. So this is the subset of ISO/IEC 18004 the share sheet
// needs and none of the rest: no alphanumeric or kanji modes, no other error
// correction level, no structured append. Pure, like highlight.ts, and
// therefore the part Vitest can hold to account.
//
// Versions stop at 9 because that is the last one whose character-count field
// is still 8 bits — 180 bytes of URL, and a symbol denser than that has
// stopped being scannable across a desk anyway.

/** A square of modules, row-major. `true` is a dark module. */
export type Matrix = boolean[][];

/** A typed-array read is `number | undefined` under noUncheckedIndexedAccess;
    every index below is bounded by construction. */
const at = (bytes: Uint8Array, i: number): number => bytes[i] ?? 0;

/** Level M — the two bits that go into the format information. */
const ECC_LEVEL = 0b00;

interface Spec {
  /** Error-correction codewords per block. */
  ec: number;
  /** [block count, data codewords per block]; two entries when they differ. */
  groups: readonly (readonly [number, number])[];
  /** Alignment-pattern centre coordinates. Version 1 has none. */
  align: readonly number[];
}

// Table 13-22 of the standard, level M only.
const SPECS: readonly Spec[] = [
  { ec: 10, groups: [[1, 16]], align: [] },
  { ec: 16, groups: [[1, 28]], align: [6, 18] },
  { ec: 26, groups: [[1, 44]], align: [6, 22] },
  { ec: 18, groups: [[2, 32]], align: [6, 26] },
  { ec: 24, groups: [[2, 43]], align: [6, 30] },
  { ec: 16, groups: [[4, 27]], align: [6, 34] },
  { ec: 18, groups: [[4, 31]], align: [6, 22, 38] },
  { ec: 22, groups: [[2, 38], [2, 39]], align: [6, 24, 42] },
  { ec: 22, groups: [[3, 36], [2, 37]], align: [6, 26, 46] },
];

const dataCodewords = (spec: Spec): number =>
  spec.groups.reduce((total, [count, size]) => total + count * size, 0);

/**
 * The module matrix for `text`.
 * @throws if the text needs a symbol larger than version 9.
 */
export function encode(text: string): Matrix {
  const bytes = new TextEncoder().encode(text);
  // The header is a 4-bit mode plus an 8-bit length: twelve bits, so a
  // payload of n bytes needs n + 2 codewords once the tail is rounded up.
  // findIndex returns -1 when the payload fits nowhere, which makes this
  // version 0 — the one number with no spec behind it.
  const version = SPECS.findIndex((spec) => bytes.length + 2 <= dataCodewords(spec)) + 1;
  const spec = SPECS[version - 1];
  if (!spec) throw new Error(`${bytes.length} bytes is past the version 9 limit`);

  const size = version * 4 + 17;
  const modules = grid(size);
  const fixed = grid(size);
  drawFunctionPatterns(modules, fixed, size, version, spec.align);
  drawCodewords(modules, fixed, size, interleave(bitstream(bytes, dataCodewords(spec)), spec));

  // The mask is chosen on the finished symbol, format information included,
  // so each candidate is drawn in full and then undone — XOR is its own
  // inverse, and the format modules are reserved and so never masked.
  let best = 0;
  let lowest = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    applyMask(modules, fixed, size, mask);
    drawFormat(modules, size, mask);
    const score = penalty(modules, size);
    if (score < lowest) [lowest, best] = [score, mask];
    applyMask(modules, fixed, size, mask);
  }
  applyMask(modules, fixed, size, best);
  drawFormat(modules, size, best);

  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => modules.get(r, c) === 1),
  );
}

/**
 * `text` as a standalone SVG, dark modules on a light field, with the four-
 * module quiet zone the standard requires — a QR printed flush to its
 * container is one a scanner refuses to find.
 *
 * The two fills are classes rather than colours: styles.css pins them, and
 * pins them the same way in both themes.
 */
export function svg(text: string, quiet = 4): string {
  const matrix = encode(text);
  const span = matrix.length + quiet * 2;

  // One path of horizontal runs rather than a rect per module: a version 4
  // symbol is a thousand modules, and a thousand elements is a document the
  // browser lays out one at a time.
  const runs: string[] = [];
  matrix.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      if (!row[c]) continue;
      const start = c;
      while (row[c + 1]) c++;
      runs.push(`M${start + quiet} ${r + quiet}h${c - start + 1}v1h-${c - start + 1}z`);
    }
  });

  return [
    `<svg viewBox="0 0 ${span} ${span}" xmlns="http://www.w3.org/2000/svg"`,
    ' shape-rendering="crispEdges" role="img" aria-label="QR code">',
    `<rect class="qr-field" width="${span}" height="${span}"/>`,
    `<path class="qr-ink" d="${runs.join('')}"/>`,
    '</svg>',
  ].join('');
}

/* --- bits ----------------------------------------------------------------- */

/** Mode, length, payload, terminator, then the two alternating pad bytes. */
function bitstream(bytes: Uint8Array, capacity: number): Uint8Array {
  const out = new Uint8Array(capacity);
  let written = 0;
  const push = (value: number, width: number): void => {
    for (let i = width - 1; i >= 0; i--, written++) {
      out[written >> 3] = at(out, written >> 3) | (((value >> i) & 1) << (7 - (written & 7)));
    }
  };
  push(0b0100, 4);
  push(bytes.length, 8);
  for (const byte of bytes) push(byte, 8);

  // The terminator is up to four zero bits, then the stream is rounded to a
  // whole codeword; both are already zero in a fresh buffer, so only the
  // write cursor moves.
  written = Math.min(written + 4, capacity * 8);
  written = Math.ceil(written / 8) * 8;
  for (let i = written / 8, pad = 0; i < capacity; i++, pad++) {
    out[i] = pad % 2 === 0 ? 0xec : 0x11;
  }
  return out;
}

/** Split into blocks, append each block's remainder, interleave both. */
function interleave(data: Uint8Array, spec: Spec): Uint8Array {
  const blocks: Uint8Array[] = [];
  let cursor = 0;
  for (const [count, size] of spec.groups) {
    for (let i = 0; i < count; i++, cursor += size) {
      blocks.push(data.subarray(cursor, cursor + size));
    }
  }
  const checks = blocks.map((block) => remainder(block, spec.ec));

  const out: number[] = [];
  const longest = Math.max(...blocks.map((block) => block.length));
  for (let i = 0; i < longest; i++) {
    for (const block of blocks) if (i < block.length) out.push(at(block, i));
  }
  for (let i = 0; i < spec.ec; i++) {
    for (const check of checks) out.push(at(check, i));
  }
  return Uint8Array.from(out);
}

// GF(256) under the QR primitive polynomial x^8 + x^4 + x^3 + x^2 + 1. The
// log table is doubled so a sum of two logs never needs a modulo.
const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i++) {
  EXP[i] = x;
  LOG[x] = i;
  x = (x << 1) ^ (x & 0x80 ? 0x11d : 0);
}
for (let i = 255; i < 512; i++) EXP[i] = at(EXP, i - 255);

const mul = (a: number, b: number): number =>
  a === 0 || b === 0 ? 0 : at(EXP, at(LOG, a) + at(LOG, b));

/** The Reed-Solomon generator polynomial, highest degree first. */
function generator(degree: number): Uint8Array {
  let poly = Uint8Array.from([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    for (let j = 0; j < poly.length; j++) {
      next[j] = at(next, j) ^ at(poly, j);
      next[j + 1] = at(next, j + 1) ^ mul(at(poly, j), at(EXP, i));
    }
    poly = next;
  }
  return poly;
}

/** The error-correction codewords for one block. */
function remainder(block: Uint8Array, degree: number): Uint8Array {
  const poly = generator(degree);
  const work = new Uint8Array(block.length + degree);
  work.set(block);
  for (let i = 0; i < block.length; i++) {
    const factor = at(work, i);
    if (factor === 0) continue;
    for (let j = 0; j < poly.length; j++) work[i + j] = at(work, i + j) ^ mul(at(poly, j), factor);
  }
  return work.slice(block.length);
}

/* --- the symbol ----------------------------------------------------------- */

interface Grid {
  get(r: number, c: number): number;
  set(r: number, c: number, value: number): void;
}

function grid(size: number): Grid {
  const cells = new Uint8Array(size * size);
  return {
    get: (r, c) => cells[r * size + c] ?? 0,
    set: (r, c, value) => void (cells[r * size + c] = value),
  };
}

/**
 * Finders, separators, timing, alignment, the always-dark module, and the
 * reservation for the format information — which is written last but has to
 * be off limits before any data is placed.
 */
function drawFunctionPatterns(
  modules: Grid,
  fixed: Grid,
  size: number,
  version: number,
  align: readonly number[],
): void {
  const put = (r: number, c: number, dark: boolean): void => {
    if (r < 0 || c < 0 || r >= size || c >= size) return;
    modules.set(r, c, dark ? 1 : 0);
    fixed.set(r, c, 1);
  };

  // Each finder with its separator: the 8x8 ring around it is drawn light in
  // the same pass, which is what keeps the pattern isolated.
  for (const [top, left] of [[0, 0], [0, size - 7], [size - 7, 0]] as const) {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const inner = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const ring = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const core = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        put(top + dr, left + dc, inner && (ring || core));
      }
    }
  }

  for (let i = 8; i < size - 8; i++) {
    put(6, i, i % 2 === 0);
    put(i, 6, i % 2 === 0);
  }

  // Alignment patterns sit at every pairing of the centre coordinates,
  // except the three that would land on a finder.
  const first = align[0];
  const last = align[align.length - 1];
  for (const r of align) {
    for (const c of align) {
      const onFinder =
        (r === first && c === first) || (r === first && c === last) || (r === last && c === first);
      if (onFinder) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          put(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
        }
      }
    }
  }

  for (let i = 0; i <= 8; i++) {
    fixed.set(i, 8, 1);
    fixed.set(8, i, 1);
  }
  for (let i = size - 8; i < size; i++) {
    fixed.set(8, i, 1);
    fixed.set(i, 8, 1);
  }

  // Version information, from version 7 up: six bits of version and twelve of
  // BCH, twice, beside the two lower finders. Leaving it out is the failure
  // that reads as a working encoder — versions 1 to 6 scan perfectly and
  // every larger symbol is refused, which looks like a capacity limit.
  if (version < 7) return;
  let check = version;
  for (let i = 0; i < 12; i++) check = (check << 1) ^ ((check >>> 11) * 0x1f25);
  const bits = (version << 12) | check;
  for (let i = 0; i < 18; i++) {
    const dark = ((bits >>> i) & 1) === 1;
    const far = size - 11 + (i % 3);
    const near = Math.floor(i / 3);
    put(near, far, dark);
    put(far, near, dark);
  }
}

/** The zigzag: two-module columns, upward then downward, skipping column 6. */
function drawCodewords(modules: Grid, fixed: Grid, size: number, data: Uint8Array): void {
  let bit = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < size; step++) {
      for (let j = 0; j < 2; j++) {
        const c = right - j;
        const upward = ((right + 1) & 2) === 0;
        const r = upward ? size - 1 - step : step;
        if (fixed.get(r, c) === 1 || bit >= data.length * 8) continue;
        modules.set(r, c, (at(data, bit >> 3) >> (7 - (bit & 7))) & 1);
        bit++;
      }
    }
  }
}

/** The eight data masks of Table 10 — true where the module inverts. */
function masked(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    default: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function applyMask(modules: Grid, fixed: Grid, size: number, mask: number): void {
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (fixed.get(r, c) === 0 && masked(mask, r, c)) modules.set(r, c, modules.get(r, c) ^ 1);
    }
  }
}

/** Format information: five bits of level and mask, BCH(15,5), then masked. */
function drawFormat(modules: Grid, size: number, mask: number): void {
  const data = (ECC_LEVEL << 3) | mask;
  let rest = data;
  for (let i = 0; i < 10; i++) rest = (rest << 1) ^ ((rest >>> 9) * 0x537);
  const bits = ((data << 10) | rest) ^ 0x5412;
  const bit = (i: number): number => (bits >>> i) & 1;

  for (let i = 0; i <= 5; i++) modules.set(i, 8, bit(i));
  modules.set(7, 8, bit(6));
  modules.set(8, 8, bit(7));
  modules.set(8, 7, bit(8));
  for (let i = 9; i < 15; i++) modules.set(8, 14 - i, bit(i));

  for (let i = 0; i < 8; i++) modules.set(8, size - 1 - i, bit(i));
  for (let i = 8; i < 15; i++) modules.set(size - 15 + i, 8, bit(i));
  modules.set(size - 8, 8, 1);
}

// The four penalty rules of section 7.8.3. The winning mask is the one that
// leaves the fewest of the shapes a decoder can mistake for structure.
const RUN_OF_FIVE = 3;
const BLOCK = 3;
const FALSE_FINDER = 40;
const IMBALANCE = 10;
const FINDER_LIKE = '1011101';
const LIGHT_AREA = '0000';

function penalty(modules: Grid, size: number): number {
  let score = 0;

  const lines: string[] = [];
  for (let i = 0; i < size; i++) {
    let row = '';
    let column = '';
    for (let j = 0; j < size; j++) {
      row += modules.get(i, j);
      column += modules.get(j, i);
    }
    lines.push(row, column);
  }

  for (const line of lines) {
    // Rule 1: five in a row is three points, and every module past the fifth
    // is one more.
    for (const run of line.match(/0{5,}|1{5,}/g) ?? []) score += RUN_OF_FIVE + run.length - 5;
    // Rule 3: the finder's own 1:1:3:1:1 ratio, wherever it appears with a
    // four-module light area on one side or the other. The line is padded
    // because the standard reads the quiet zone as light, so a pattern flush
    // against the edge of the symbol counts too.
    const probe = LIGHT_AREA + line + LIGHT_AREA;
    for (let at = probe.indexOf(FINDER_LIKE); at >= 0; ) {
      const after = at + FINDER_LIKE.length;
      const isolated =
        probe.slice(at - LIGHT_AREA.length, at) === LIGHT_AREA ||
        probe.slice(after, after + LIGHT_AREA.length) === LIGHT_AREA;
      if (isolated) score += FALSE_FINDER;
      // Past the whole pattern when it counted; otherwise past its middle,
      // where the next 1:1:3:1:1 could start overlapping this one.
      at = probe.indexOf(FINDER_LIKE, isolated ? after : at + 4);
    }
  }

  // Rule 2: every 2x2 block of one colour, counted once per top-left corner.
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const first = modules.get(r, c);
      if (
        first === modules.get(r, c + 1) &&
        first === modules.get(r + 1, c) &&
        first === modules.get(r + 1, c + 1)
      ) {
        score += BLOCK;
      }
    }
  }

  // Rule 4: every five percent the symbol drifts away from half dark.
  let dark = 0;
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) dark += modules.get(r, c);
  const drift = Math.abs((dark * 100) / (size * size) - 50);
  return score + Math.floor(drift / 5) * IMBALANCE;
}
