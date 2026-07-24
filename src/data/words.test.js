import { describe, expect, it } from 'vitest';
import { WORDS } from './words.js';

describe('WORDS', () => {
  it('has at least 20 entries', () => {
    expect(WORDS.length).toBeGreaterThanOrEqual(20);
  });

  it('has a lowercase 3-4 letter word and a non-empty emoji for every entry', () => {
    WORDS.forEach(({ word, emoji }) => {
      expect(word).toMatch(/^[a-z]{3,4}$/);
      expect(typeof emoji).toBe('string');
      expect(emoji.length).toBeGreaterThan(0);
    });
  });

  it('has no duplicate words', () => {
    const unique = new Set(WORDS.map((entry) => entry.word));
    expect(unique.size).toBe(WORDS.length);
  });
});
