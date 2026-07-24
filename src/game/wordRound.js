import { createShuffleBag } from './shuffleBag.js';
import { WORDS } from '../data/words.js';

const ROUND_LENGTH = 8;

export function createWordRound() {
  const bag = createShuffleBag(WORDS);
  let currentWord = bag.next();
  let letterIndex = 0;
  let wordsSolved = 0;
  let complete = false;

  return {
    get word() {
      return currentWord.word;
    },
    get emoji() {
      return currentWord.emoji;
    },
    get letterIndex() {
      return letterIndex;
    },
    get wordsSolved() {
      return wordsSolved;
    },
    get complete() {
      return complete;
    },
    get targetLetter() {
      return currentWord.word[letterIndex];
    },
    submitKey(key) {
      if (complete) {
        return { correct: false, wordComplete: false, roundComplete: true };
      }
      const correct = key.toLowerCase() === currentWord.word[letterIndex];
      let wordComplete = false;
      if (correct) {
        letterIndex += 1;
        if (letterIndex >= currentWord.word.length) {
          wordComplete = true;
          wordsSolved += 1;
          letterIndex = 0;
          if (wordsSolved >= ROUND_LENGTH) {
            complete = true;
          } else {
            currentWord = bag.next();
          }
        }
      }
      return { correct, wordComplete, roundComplete: complete };
    },
  };
}
