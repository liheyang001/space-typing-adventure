import { describe, expect, it } from 'vitest';
import { KEYBOARD_ROWS } from './keyboardLayout.js';

describe('KEYBOARD_ROWS', () => {
  it('contains every letter A-Z exactly once across all rows', () => {
    const flattened = KEYBOARD_ROWS.flat();
    const expected = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    expect(flattened.slice().sort()).toEqual(expected.slice().sort());
  });
});
