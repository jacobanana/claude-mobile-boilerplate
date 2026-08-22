import { describe, expect, it } from 'vitest';
import { slug, wrapIndex } from './tabs';

describe('slug', () => {
  it('makes a label safe to use in an id', () => {
    expect(slug('From an issue')).toBe('from-an-issue');
    expect(slug('CI / CD')).toBe('ci-cd');
  });

  it('leaves no leading or trailing separator to double up on', () => {
    expect(slug('  Before  ')).toBe('before');
    expect(slug('— After —')).toBe('after');
  });

  it('keeps two different labels different', () => {
    expect(slug('The gate')).not.toBe(slug('The tree'));
  });
});

describe('wrapIndex', () => {
  it('moves one tab at a time', () => {
    expect(wrapIndex(0, 1, 3)).toBe(1);
    expect(wrapIndex(2, -1, 3)).toBe(1);
  });

  it('wraps at both ends, unlike the carousel', () => {
    expect(wrapIndex(2, 1, 3)).toBe(0);
    expect(wrapIndex(0, -1, 3)).toBe(2);
  });

  it('has an answer when no tab is selected yet', () => {
    // findIndex returns -1 on a strip nothing is marked current in.
    expect(wrapIndex(-1, 1, 3)).toBe(0);
    expect(wrapIndex(-1, -1, 3)).toBe(1);
  });

  it('survives a group with nothing in it', () => {
    expect(wrapIndex(0, 1, 0)).toBe(0);
  });
});
