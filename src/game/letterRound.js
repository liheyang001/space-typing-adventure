import { createShuffleBag } from './shuffleBag.js';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const ROUND_LENGTH = 10;

export function createLetterRound() {
  const bag = createShuffleBag(LETTERS);
  let target = bag.next();
  let solved = 0;
  let complete = false;

  return {
    get target() {
      return target;
    },
    get solved() {
      return solved;
    },
    get complete() {
      return complete;
    },
    submitKey(key) {
      if (complete) {
        return { correct: false, roundComplete: true };
      }
      const correct = key.toUpperCase() === target;
      if (correct) {
        solved += 1;
        if (solved >= ROUND_LENGTH) {
          complete = true;
        } else {
          target = bag.next();
        }
      }
      return { correct, roundComplete: complete };
    },
  };
}
