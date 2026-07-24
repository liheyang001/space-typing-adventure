import { describe, expect, it } from 'vitest';
import { createWordRound } from './wordRound.js';

describe('createWordRound', () => {
  it('starts on letterIndex 0 of the first word', () => {
    const round = createWordRound();
    expect(round.letterIndex).toBe(0);
    expect(round.targetLetter).toBe(round.word[0]);
  });

  it('advances letterIndex on a correct key and ignores a wrong key', () => {
    const round = createWordRound();
    const correctLetter = round.targetLetter;
    const wrongLetter = correctLetter === 'z' ? 'y' : 'z';

    const wrongResult = round.submitKey(wrongLetter);
    expect(wrongResult.correct).toBe(false);
    expect(round.letterIndex).toBe(0);

    const rightResult = round.submitKey(correctLetter);
    expect(rightResult.correct).toBe(true);
    expect(round.letterIndex).toBe(1);
  });

  it('completes a word after typing all of its letters and moves to a new word', () => {
    const round = createWordRound();
    const firstWord = round.word;
    let result;
    for (const letter of firstWord) {
      result = round.submitKey(letter);
    }
    expect(result.wordComplete).toBe(true);
    expect(round.wordsSolved).toBe(1);
    expect(round.letterIndex).toBe(0);
    expect(round.word).not.toBe(firstWord);
  });

  it('completes the round after 8 words are solved', () => {
    const round = createWordRound();
    for (let i = 0; i < 8; i += 1) {
      const word = round.word;
      for (const letter of word) {
        round.submitKey(letter);
      }
    }
    expect(round.complete).toBe(true);
    expect(round.wordsSolved).toBe(8);
  });
});
