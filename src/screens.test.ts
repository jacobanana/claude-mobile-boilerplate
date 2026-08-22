import { describe, expect, it } from 'vitest';
import { withTap } from './screens';

const SVG = '<svg viewBox="0 0 360 740"><rect width="360" height="740"/></svg>';

describe('withTap', () => {
  it('rings the named box, inside the drawing', () => {
    const out = withTap(SVG, '16 458 270 54');
    expect(out).toContain('x="16" y="458" width="270" height="54"');
    expect(out.endsWith('</svg>')).toBe(true);
    expect(out.indexOf('s-tap')).toBeLessThan(out.lastIndexOf('</svg>'));
  });

  it('takes an optional corner radius, for a round button', () => {
    expect(withTap(SVG, '298 669 44 44 22')).toContain('rx="22"');
    expect(withTap(SVG, '298 669 44 44')).toContain('rx="12"');
  });

  it('leaves a screen with nothing to tap exactly as it was', () => {
    expect(withTap(SVG)).toBe(SVG);
    expect(withTap(SVG, '')).toBe(SVG);
  });

  it('draws nothing rather than guessing at a malformed box', () => {
    // A ring in the wrong place points at the wrong control confidently.
    expect(withTap(SVG, '16 458 270')).toBe(SVG);
    expect(withTap(SVG, '16 458 270 54 12 99')).toBe(SVG);
    expect(withTap(SVG, 'left of the send button')).toBe(SVG);
    expect(withTap(SVG, '16 458 0 54')).toBe(SVG);
  });

  it('survives trailing whitespace after the closing tag', () => {
    expect(withTap(`${SVG}\n`, '16 458 270 54')).toContain('s-tap-ring');
  });
});
