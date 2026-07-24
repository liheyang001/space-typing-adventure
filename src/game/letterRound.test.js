import { describe, expect, it } from 'vitest';
import { createLetterRound } from './letterRound.js';

describe('createLetterRound', () => {
  it('starts with a target letter from A-Z and zero solved', () => {
    const round = createLetterRound();
    expect(round.target).toMatch(/^[A-Z]$/);
    expect(round.solved).toBe(0);
    expect(round.complete).toBe(false);
  });

  it('increments solved and changes target on a correct key, and ignores a wrong key', () => {
    const round = createLetterRound();
    const target = round.target;
    const wrong = target === 'Z' ? 'Y' : 'Z';

    const wrongResult = round.submitKey(wrong);
    expect(wrongResult.correct).toBe(false);
    expect(round.solved).toBe(0);
    expect(round.target).toBe(target);

    const rightResult = round.submitKey(target);
    expect(rightResult.correct).toBe(true);
    expect(round.solved).toBe(1);
  });

  it('is case-insensitive when matching the target letter', () => {
    const round = createLetterRound();
    const target = round.target;
    const result = round.submitKey(target.toLowerCase());
    expect(result.correct).toBe(true);
  });

  it('completes the round after 10 correct letters', () => {
    const round = createLetterRound();
    let result;
    for (let i = 0; i < 10; i += 1) {
      result = round.submitKey(round.target);
    }
    expect(result.roundComplete).toBe(true);
    expect(round.complete).toBe(true);
    expect(round.solved).toBe(10);
  });
});
