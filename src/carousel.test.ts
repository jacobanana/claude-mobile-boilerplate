import { describe, expect, it } from 'vitest';
import { nearestIndex, stepIndex } from './carousel';

describe('nearestIndex', () => {
  const centres = [140, 420, 700, 980];

  it('picks the frame the viewport is centred on', () => {
    expect(nearestIndex(140, centres)).toBe(0);
    expect(nearestIndex(700, centres)).toBe(2);
  });

  it('picks the nearer of two while a swipe is still moving', () => {
    // The midpoint of the first two frames is 280.
    expect(nearestIndex(270, centres)).toBe(0);
    expect(nearestIndex(290, centres)).toBe(1);
  });

  it('holds the end frames when the scroller is rubber-banded past them', () => {
    expect(nearestIndex(-200, centres)).toBe(0);
    expect(nearestIndex(4000, centres)).toBe(3);
  });

  it('has an answer for a strip that has not been laid out yet', () => {
    expect(nearestIndex(0, [])).toBe(0);
  });
});

describe('stepIndex', () => {
  it('moves one frame at a time', () => {
    expect(stepIndex(2, 1, 7)).toBe(3);
    expect(stepIndex(2, -1, 7)).toBe(1);
  });

  it('clamps rather than wrapping, at both ends', () => {
    expect(stepIndex(0, -1, 7)).toBe(0);
    expect(stepIndex(6, 1, 7)).toBe(6);
  });

  it('survives being asked about an empty strip', () => {
    expect(stepIndex(0, 1, 0)).toBe(0);
  });
});
