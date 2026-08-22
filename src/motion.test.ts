import { describe, expect, it } from 'vitest';
import { offset } from './motion';

describe('offset', () => {
  it('cascades across a row', () => {
    expect(offset(0)).toBeCloseTo(0);
    expect(offset(1)).toBeLessThan(offset(2));
  });

  it('repeats instead of accumulating', () => {
    // The tenth step of a workflow must not wait on the nine before it.
    expect(offset(3)).toBeCloseTo(offset(0));
    expect(offset(9)).toBeCloseTo(offset(0));
    expect(offset(10)).toBeCloseTo(offset(1));
  });

  it('never delays longer than a row', () => {
    for (let i = 0; i < 40; i++) expect(offset(i)).toBeLessThan(0.2);
  });
});
