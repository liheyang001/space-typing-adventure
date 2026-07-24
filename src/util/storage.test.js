import { beforeEach, describe, expect, it } from 'vitest';
import { addStars, getStars } from './storage.js';

describe('storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns 0 stars when nothing has been saved yet', () => {
    expect(getStars()).toBe(0);
  });

  it('adds stars and persists the new total', () => {
    const total = addStars(1);
    expect(total).toBe(1);
    expect(getStars()).toBe(1);
  });

  it('accumulates stars across multiple calls', () => {
    addStars(1);
    addStars(1);
    const total = addStars(1);
    expect(total).toBe(3);
    expect(getStars()).toBe(3);
  });
});
