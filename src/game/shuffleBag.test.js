import { describe, expect, it } from 'vitest';
import { createShuffleBag } from './shuffleBag.js';

describe('createShuffleBag', () => {
  it('returns every item exactly once within the first full cycle', () => {
    const items = ['a', 'b', 'c', 'd', 'e'];
    const bag = createShuffleBag(items);
    const drawn = Array.from({ length: items.length }, () => bag.next());
    expect(drawn.slice().sort()).toEqual(items.slice().sort());
  });

  it('never returns the same item twice in a row across many draws', () => {
    const items = ['a', 'b', 'c'];
    const bag = createShuffleBag(items);
    let previous = bag.next();
    for (let i = 0; i < 500; i += 1) {
      const current = bag.next();
      expect(current).not.toBe(previous);
      previous = current;
    }
  });
});
