# Space Typing Adventure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a browser-based, space-themed typing practice game (Phaser + Vite) with a Letters mode and a Words mode, guided by an on-screen virtual keyboard, for a 6-year-old who knows the alphabet but not the keyboard layout.

**Architecture:** Pure, framework-free game-logic modules (shuffle bag, letter round, word round, keyboard layout, storage) are built and unit-tested first with Vitest. Phaser scenes and UI components are thin wrappers that render this logic and are verified manually in a real browser, per the frontend testing requirement.

**Tech Stack:** Phaser 3, Vite, Vitest + jsdom (for the pure-logic unit tests). No external image/audio assets — visuals are emoji text objects, sound effects are synthesized at runtime with the Web Audio API.

**Deviation from the design spec:** The spec's project structure lists a `BootScene.js` for asset preloading. Since this project has zero files to preload (no images/audio to load — everything is emoji text and synthesized sound), a boot scene would do nothing but immediately hand off to the menu. It's cut for v1; `MainMenuScene` is the entry scene directly. Nothing user-visible changes.

---

## File Structure

```
TypingGame/
  index.html
  package.json
  vite.config.js
  vitest.config.js
  .gitignore
  README.md
  src/
    main.js
    scenes/
      MainMenuScene.js
      LetterScene.js
      WordScene.js
    ui/
      VirtualKeyboard.js
      LevelCompleteOverlay.js
      keyboardLayout.js
      keyboardLayout.test.js
    game/
      shuffleBag.js
      shuffleBag.test.js
      letterRound.js
      letterRound.test.js
      wordRound.js
      wordRound.test.js
    data/
      words.js
      words.test.js
    audio/
      sfx.js
    util/
      storage.js
      storage.test.js
```

Tests live next to the file they test (Vitest convention) so related code and tests move together.

---

## Task 1: Scaffold the Vite + Phaser project

**Files:**
- Create: `package.json`
- Create: `vite.config.js`
- Create: `index.html`
- Create: `src/main.js`
- Create: `.gitignore`

- [ ] **Step 1: Write `package.json`**

```json
{
  "name": "space-typing-adventure",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest run"
  },
  "dependencies": {
    "phaser": "^3.80.1"
  },
  "devDependencies": {
    "jsdom": "^25.0.1",
    "vite": "^5.4.11",
    "vitest": "^2.1.5"
  }
}
```

- [ ] **Step 2: Write `.gitignore`**

```
node_modules/
dist/
```

- [ ] **Step 3: Write `vite.config.js`**

```js
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    open: true,
  },
});
```

- [ ] **Step 4: Write `index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Space Typing Adventure</title>
    <style>
      html, body { margin: 0; padding: 0; background: #0b1130; }
      #game-container { display: flex; justify-content: center; align-items: center; min-height: 100vh; }
    </style>
  </head>
  <body>
    <div id="game-container"></div>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
```

- [ ] **Step 5: Write `src/main.js` (temporary smoke-test scene)**

```js
import Phaser from 'phaser';

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: 'game-container',
  backgroundColor: '#0b1130',
  scene: {
    create() {
      this.add
        .text(400, 300, 'Loading Space Typing Adventure...', {
          fontSize: '20px',
          color: '#ffffff',
        })
        .setOrigin(0.5);
    },
  },
};

new Phaser.Game(config);
```

This inline scene is replaced with the real scene list in Task 13.

- [ ] **Step 6: Install dependencies**

Run: `npm install`
Expected: completes with no errors, creates `node_modules/` and `package-lock.json`.

- [ ] **Step 7: Verify the build pipeline works**

Run: `npm run build`
Expected: `vite v5.x.x building for production...` followed by `✓ built in ...` and a `dist/` folder created with `index.html` and bundled JS inside.

- [ ] **Step 8: Commit**

```bash
git add package.json package-lock.json .gitignore vite.config.js index.html src/main.js
git commit -m "Scaffold Vite + Phaser project skeleton"
```

---

## Task 2: Add Vitest + storage.js (star persistence)

**Files:**
- Create: `vitest.config.js`
- Create: `src/util/storage.js`
- Test: `src/util/storage.test.js`

- [ ] **Step 1: Write `vitest.config.js`**

```js
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
  },
});
```

- [ ] **Step 2: Write the failing test `src/util/storage.test.js`**

```js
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
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `npx vitest run src/util/storage.test.js`
Expected: FAIL — `Cannot find module './storage.js'` (or similar resolution error), since `storage.js` doesn't exist yet.

- [ ] **Step 4: Write `src/util/storage.js`**

```js
const STORAGE_KEY = 'spaceTypingAdventure.stars';

export function getStars() {
  const raw = localStorage.getItem(STORAGE_KEY);
  const value = Number.parseInt(raw, 10);
  return Number.isNaN(value) ? 0 : value;
}

export function addStars(amount) {
  const next = getStars() + amount;
  localStorage.setItem(STORAGE_KEY, String(next));
  return next;
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run src/util/storage.test.js`
Expected: `Test Files 1 passed`, `Tests 3 passed`.

- [ ] **Step 6: Commit**

```bash
git add vitest.config.js src/util/storage.js src/util/storage.test.js
git commit -m "Add star persistence via localStorage"
```

---

## Task 3: shuffleBag — no-immediate-repeat randomizer

**Files:**
- Create: `src/game/shuffleBag.js`
- Test: `src/game/shuffleBag.test.js`

- [ ] **Step 1: Write the failing test `src/game/shuffleBag.test.js`**

```js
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/game/shuffleBag.test.js`
Expected: FAIL — `Cannot find module './shuffleBag.js'`.

- [ ] **Step 3: Write `src/game/shuffleBag.js`**

```js
export function createShuffleBag(items) {
  let deck = [];
  let lastItem = null;

  function reshuffle() {
    deck = [...items];
    for (let i = deck.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    if (deck.length > 1 && deck[0] === lastItem) {
      [deck[0], deck[1]] = [deck[1], deck[0]];
    }
  }

  reshuffle();

  return {
    next() {
      if (deck.length === 0) reshuffle();
      const item = deck.shift();
      lastItem = item;
      return item;
    },
  };
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/game/shuffleBag.test.js`
Expected: `Test Files 1 passed`, `Tests 2 passed`.

- [ ] **Step 5: Commit**

```bash
git add src/game/shuffleBag.js src/game/shuffleBag.test.js
git commit -m "Add shuffle-bag randomizer with no-immediate-repeat guarantee"
```

---

## Task 4: Word list data

**Files:**
- Create: `src/data/words.js`
- Test: `src/data/words.test.js`

- [ ] **Step 1: Write the failing test `src/data/words.test.js`**

```js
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/data/words.test.js`
Expected: FAIL — `Cannot find module './words.js'`.

- [ ] **Step 3: Write `src/data/words.js`**

```js
export const WORDS = [
  { word: 'cat', emoji: '🐱' },
  { word: 'dog', emoji: '🐶' },
  { word: 'sun', emoji: '☀️' },
  { word: 'hat', emoji: '👒' },
  { word: 'pig', emoji: '🐷' },
  { word: 'box', emoji: '📦' },
  { word: 'cup', emoji: '☕' },
  { word: 'bed', emoji: '🛏️' },
  { word: 'bus', emoji: '🚌' },
  { word: 'egg', emoji: '🥚' },
  { word: 'owl', emoji: '🦉' },
  { word: 'bee', emoji: '🐝' },
  { word: 'fox', emoji: '🦊' },
  { word: 'ant', emoji: '🐜' },
  { word: 'car', emoji: '🚗' },
  { word: 'hen', emoji: '🐔' },
  { word: 'key', emoji: '🔑' },
  { word: 'cow', emoji: '🐮' },
  { word: 'frog', emoji: '🐸' },
  { word: 'fish', emoji: '🐟' },
  { word: 'moon', emoji: '🌙' },
  { word: 'star', emoji: '⭐' },
  { word: 'book', emoji: '📖' },
  { word: 'ball', emoji: '⚽' },
  { word: 'duck', emoji: '🦆' },
  { word: 'lion', emoji: '🦁' },
  { word: 'bird', emoji: '🐦' },
  { word: 'cake', emoji: '🎂' },
];
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/data/words.test.js`
Expected: `Test Files 1 passed`, `Tests 3 passed`.

- [ ] **Step 5: Commit**

```bash
git add src/data/words.js src/data/words.test.js
git commit -m "Add curated word list with emoji illustrations"
```

---

## Task 5: Keyboard layout data

**Files:**
- Create: `src/ui/keyboardLayout.js`
- Test: `src/ui/keyboardLayout.test.js`

- [ ] **Step 1: Write the failing test `src/ui/keyboardLayout.test.js`**

```js
import { describe, expect, it } from 'vitest';
import { KEYBOARD_ROWS } from './keyboardLayout.js';

describe('KEYBOARD_ROWS', () => {
  it('contains every letter A-Z exactly once across all rows', () => {
    const flattened = KEYBOARD_ROWS.flat();
    const expected = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    expect(flattened.slice().sort()).toEqual(expected.slice().sort());
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/ui/keyboardLayout.test.js`
Expected: FAIL — `Cannot find module './keyboardLayout.js'`.

- [ ] **Step 3: Write `src/ui/keyboardLayout.js`**

```js
export const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/ui/keyboardLayout.test.js`
Expected: `Test Files 1 passed`, `Tests 1 passed`.

- [ ] **Step 5: Commit**

```bash
git add src/ui/keyboardLayout.js src/ui/keyboardLayout.test.js
git commit -m "Add QWERTY keyboard layout data and key-position lookup"
```

---

## Task 6: letterRound — Letters mode game logic

**Files:**
- Create: `src/game/letterRound.js`
- Test: `src/game/letterRound.test.js`

- [ ] **Step 1: Write the failing test `src/game/letterRound.test.js`**

```js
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/game/letterRound.test.js`
Expected: FAIL — `Cannot find module './letterRound.js'`.

- [ ] **Step 3: Write `src/game/letterRound.js`**

```js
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
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/game/letterRound.test.js`
Expected: `Test Files 1 passed`, `Tests 4 passed`.

- [ ] **Step 5: Commit**

```bash
git add src/game/letterRound.js src/game/letterRound.test.js
git commit -m "Add Letters mode round logic"
```

---

## Task 7: wordRound — Words mode game logic

**Files:**
- Create: `src/game/wordRound.js`
- Test: `src/game/wordRound.test.js`

- [ ] **Step 1: Write the failing test `src/game/wordRound.test.js`**

```js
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/game/wordRound.test.js`
Expected: FAIL — `Cannot find module './wordRound.js'`.

- [ ] **Step 3: Write `src/game/wordRound.js`**

```js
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
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/game/wordRound.test.js`
Expected: `Test Files 1 passed`, `Tests 4 passed`.

- [ ] **Step 5: Commit**

```bash
git add src/game/wordRound.js src/game/wordRound.test.js
git commit -m "Add Words mode round logic"
```

---

## Task 8: Synthesized sound effects

**Files:**
- Create: `src/audio/sfx.js`

No automated test for this file: jsdom (our Vitest environment) does not implement the Web Audio API, so a unit test could only assert against a mock rather than real audio behavior. It's verified manually, by ear, once it's wired into a scene in Task 11.

- [ ] **Step 1: Write `src/audio/sfx.js`**

```js
let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function playTone(frequency, startTime, duration, ctx, type = 'sine') {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(0.3, startTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration);
}

export function playCorrect() {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  playTone(523.25, now, 0.12, ctx);
  playTone(783.99, now + 0.1, 0.15, ctx);
}

export function playWrong() {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  playTone(196, now, 0.2, ctx, 'triangle');
}

export function playFanfare() {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => {
    playTone(freq, now + index * 0.12, 0.18, ctx);
  });
}

export function playClick() {
  const ctx = getAudioContext();
  playTone(440, ctx.currentTime, 0.05, ctx, 'square');
}
```

- [ ] **Step 2: Verify there are no syntax/build errors**

Run: `npm run build`
Expected: build succeeds (this file isn't imported anywhere yet, but Vite/esbuild still parses it as part of the project; a syntax error would otherwise only surface once imported — as a cheap sanity check, also run `node --check src/audio/sfx.js`).
Expected: no output (silent success) from `node --check`.

- [ ] **Step 3: Commit**

```bash
git add src/audio/sfx.js
git commit -m "Add Web Audio synthesized sound effects"
```

---

## Task 9: VirtualKeyboard UI component

**Files:**
- Create: `src/ui/VirtualKeyboard.js`

No automated test: this is a Phaser rendering component and requires a running Phaser game/canvas context to instantiate. It's verified visually once used in Task 11.

- [ ] **Step 1: Write `src/ui/VirtualKeyboard.js`**

```js
import Phaser from 'phaser';
import { KEYBOARD_ROWS } from './keyboardLayout.js';

const KEY_SIZE = 40;
const KEY_GAP = 6;
const ROW_INDENT = [0, KEY_SIZE * 0.5, KEY_SIZE * 1.5];

export default class VirtualKeyboard extends Phaser.GameObjects.Container {
  constructor(scene, x, y) {
    super(scene, x, y);
    scene.add.existing(this);

    this.keyRects = {};

    KEYBOARD_ROWS.forEach((row, rowIndex) => {
      const rowWidth = row.length * (KEY_SIZE + KEY_GAP) - KEY_GAP;
      const startX = ROW_INDENT[rowIndex] - rowWidth / 2 + KEY_SIZE / 2;
      const rowY = rowIndex * (KEY_SIZE + KEY_GAP);

      row.forEach((letter, colIndex) => {
        const keyX = startX + colIndex * (KEY_SIZE + KEY_GAP);
        const rect = scene.add
          .rectangle(keyX, rowY, KEY_SIZE, KEY_SIZE, 0x2b3a67)
          .setStrokeStyle(2, 0x6c7fb8);
        const label = scene.add
          .text(keyX, rowY, letter, { fontSize: '18px', color: '#ffffff' })
          .setOrigin(0.5);
        this.add([rect, label]);
        this.keyRects[letter] = rect;
      });
    });
  }

  highlight(letter) {
    const upper = letter.toUpperCase();
    Object.entries(this.keyRects).forEach(([key, rect]) => {
      this.scene.tweens.killTweensOf(rect);
      rect.setScale(1);
      if (key === upper) {
        rect.setFillStyle(0xffd23f);
        this.scene.tweens.add({
          targets: rect,
          scale: 1.15,
          yoyo: true,
          repeat: -1,
          duration: 400,
        });
      } else {
        rect.setFillStyle(0x2b3a67);
      }
    });
  }
}
```

- [ ] **Step 2: Verify there are no syntax errors**

Run: `node --check src/ui/VirtualKeyboard.js`
Expected: no output (silent success). Note this only checks syntax, not the Phaser/JSX-free semantics — the real check is the visual one in Task 11.

- [ ] **Step 3: Commit**

```bash
git add src/ui/VirtualKeyboard.js
git commit -m "Add on-screen virtual keyboard component"
```

---

## Task 10: LevelCompleteOverlay UI component

**Files:**
- Create: `src/ui/LevelCompleteOverlay.js`

No automated test, for the same reason as Task 9 — verified visually in Task 11.

- [ ] **Step 1: Write `src/ui/LevelCompleteOverlay.js`**

```js
import Phaser from 'phaser';

export default class LevelCompleteOverlay extends Phaser.GameObjects.Container {
  constructor(scene, { onPlayAgain, onBackToMenu }) {
    super(scene, scene.scale.width / 2, scene.scale.height / 2);
    scene.add.existing(this);
    this.setDepth(100);

    const bg = scene.add
      .rectangle(0, 0, 420, 300, 0x0b1130, 0.95)
      .setStrokeStyle(3, 0xffd23f);
    const title = scene.add
      .text(0, -100, 'Great job! \u{1F31F}', { fontSize: '32px', color: '#ffffff' })
      .setOrigin(0.5);
    const planet = scene.add.text(60, -30, '\u{1FA90}', { fontSize: '48px' }).setOrigin(0.5);
    const rocket = scene.add.text(-120, -30, '\u{1F680}', { fontSize: '40px' }).setOrigin(0.5);

    const playAgainBtn = scene.add
      .text(0, 40, 'Play Again', {
        fontSize: '22px',
        color: '#0b1130',
        backgroundColor: '#ffd23f',
        padding: { x: 16, y: 8 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    playAgainBtn.on('pointerdown', () => onPlayAgain());

    const backBtn = scene.add
      .text(0, 90, 'Back to Menu', {
        fontSize: '22px',
        color: '#0b1130',
        backgroundColor: '#8fd3ff',
        padding: { x: 16, y: 8 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    backBtn.on('pointerdown', () => onBackToMenu());

    this.add([bg, title, planet, rocket, playAgainBtn, backBtn]);

    scene.tweens.add({
      targets: rocket,
      x: 10,
      duration: 600,
      ease: 'Sine.easeOut',
    });
  }
}
```

- [ ] **Step 2: Verify there are no syntax errors**

Run: `node --check src/ui/LevelCompleteOverlay.js`
Expected: no output (silent success).

- [ ] **Step 3: Commit**

```bash
git add src/ui/LevelCompleteOverlay.js
git commit -m "Add level-complete celebration overlay component"
```

---

## Task 11: LetterScene — wire up Letters mode end-to-end

**Files:**
- Create: `src/scenes/LetterScene.js`
- Modify: `src/main.js`

- [ ] **Step 1: Write `src/scenes/LetterScene.js`**

```js
import Phaser from 'phaser';
import { createLetterRound } from '../game/letterRound.js';
import VirtualKeyboard from '../ui/VirtualKeyboard.js';
import LevelCompleteOverlay from '../ui/LevelCompleteOverlay.js';
import { addStars } from '../util/storage.js';
import { playCorrect, playWrong, playFanfare } from '../audio/sfx.js';

export default class LetterScene extends Phaser.Scene {
  constructor() {
    super('LetterScene');
  }

  create() {
    this.round = createLetterRound();
    this.overlay = null;

    this.add
      .text(400, 60, 'Find the letter:', { fontSize: '24px', color: '#8fd3ff' })
      .setOrigin(0.5);

    this.targetText = this.add
      .text(400, 130, this.round.target, {
        fontSize: '96px',
        color: '#ffd23f',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.progressText = this.add
      .text(400, 200, `${this.round.solved} / 10`, { fontSize: '20px', color: '#ffffff' })
      .setOrigin(0.5);

    this.rocket = this.add.text(400, 260, '\u{1F680}', { fontSize: '48px' }).setOrigin(0.5);

    this.keyboard = new VirtualKeyboard(this, 400, 420);
    this.keyboard.highlight(this.round.target);

    this.input.keyboard.on('keydown', this.handleKeyDown, this);
    this.events.once('shutdown', () => {
      this.input.keyboard.off('keydown', this.handleKeyDown, this);
    });
  }

  handleKeyDown(event) {
    if (this.overlay) return;
    if (!/^[a-zA-Z]$/.test(event.key)) return;

    const result = this.round.submitKey(event.key);

    if (result.correct) {
      playCorrect();
      this.progressText.setText(`${this.round.solved} / 10`);
      this.tweens.add({ targets: this.rocket, y: this.rocket.y - 10, yoyo: true, duration: 150 });
      this.spawnStarBurst();

      if (result.roundComplete) {
        playFanfare();
        addStars(1);
        this.showLevelComplete();
      } else {
        this.targetText.setText(this.round.target);
        this.keyboard.highlight(this.round.target);
      }
    } else {
      playWrong();
      this.tweens.add({
        targets: this.targetText,
        x: this.targetText.x + 8,
        duration: 60,
        yoyo: true,
        repeat: 3,
      });
    }
  }

  spawnStarBurst() {
    for (let i = 0; i < 5; i += 1) {
      const star = this.add.text(400, 260, '\u{2B50}', { fontSize: '24px' }).setOrigin(0.5);
      this.tweens.add({
        targets: star,
        x: 400 + Phaser.Math.Between(-120, 120),
        y: 260 - Phaser.Math.Between(40, 120),
        alpha: 0,
        duration: 500,
        onComplete: () => star.destroy(),
      });
    }
  }

  showLevelComplete() {
    this.overlay = new LevelCompleteOverlay(this, {
      onPlayAgain: () => this.scene.restart(),
      onBackToMenu: () => this.scene.start('MainMenuScene'),
    });
  }
}
```

- [ ] **Step 2: Modify `src/main.js` to boot directly into LetterScene for this verification pass**

```js
import Phaser from 'phaser';
import LetterScene from './scenes/LetterScene.js';

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: 'game-container',
  backgroundColor: '#0b1130',
  scene: [LetterScene],
};

new Phaser.Game(config);
```

- [ ] **Step 3: Manually verify in a real browser**

Run: `npm run dev` (opens the browser automatically per `vite.config.js`)

Checklist — confirm each of these, using your physical keyboard:
- A large target letter appears at the top, and the matching key is highlighted (glowing yellow, pulsing) on the on-screen keyboard below.
- Pressing the correct key: plays an ascending chime, the rocket bounces, a handful of ⭐ fly outward and fade, the progress counter increments (e.g. `1 / 10`), and a new target letter/highlight appears.
- Pressing a wrong key: plays a soft low blip, the target letter shakes briefly, target and progress counter do **not** change.
- After 10 correct letters: a fanfare plays, an overlay appears with "Great job! 🌟", a rocket flies toward a planet, and "Play Again" / "Back to Menu" buttons are shown.
- "Play Again" restarts the round from letter 1 of a fresh shuffle.
- ("Back to Menu" will 404/no-op today since `MainMenuScene` doesn't exist yet — that's expected and gets fixed in Task 13.)

Stop the dev server (Ctrl+C) once verified.

- [ ] **Step 4: Commit**

```bash
git add src/scenes/LetterScene.js src/main.js
git commit -m "Wire up Letters mode gameplay scene"
```

---

## Task 12: WordScene — wire up Words mode end-to-end

**Files:**
- Create: `src/scenes/WordScene.js`
- Modify: `src/main.js`

- [ ] **Step 1: Write `src/scenes/WordScene.js`**

```js
import Phaser from 'phaser';
import { createWordRound } from '../game/wordRound.js';
import VirtualKeyboard from '../ui/VirtualKeyboard.js';
import LevelCompleteOverlay from '../ui/LevelCompleteOverlay.js';
import { addStars } from '../util/storage.js';
import { playCorrect, playWrong, playFanfare } from '../audio/sfx.js';

export default class WordScene extends Phaser.Scene {
  constructor() {
    super('WordScene');
  }

  create() {
    this.round = createWordRound();
    this.overlay = null;
    this.letterTexts = [];

    this.add
      .text(400, 50, 'Type the word:', { fontSize: '24px', color: '#8fd3ff' })
      .setOrigin(0.5);

    this.emojiText = this.add.text(400, 110, this.round.emoji, { fontSize: '64px' }).setOrigin(0.5);

    this.wordContainer = this.add.container(400, 190);

    this.progressText = this.add
      .text(400, 240, `${this.round.wordsSolved} / 8`, { fontSize: '20px', color: '#ffffff' })
      .setOrigin(0.5);

    this.rocket = this.add.text(400, 290, '\u{1F680}', { fontSize: '48px' }).setOrigin(0.5);

    this.keyboard = new VirtualKeyboard(this, 400, 440);

    this.renderWord();
    this.keyboard.highlight(this.round.targetLetter);

    this.input.keyboard.on('keydown', this.handleKeyDown, this);
    this.events.once('shutdown', () => {
      this.input.keyboard.off('keydown', this.handleKeyDown, this);
    });
  }

  renderWord() {
    this.wordContainer.removeAll(true);
    this.letterTexts = [];
    const word = this.round.word;
    const spacing = 44;
    const startX = -((word.length - 1) * spacing) / 2;

    word.split('').forEach((letter, index) => {
      const box = this.add
        .rectangle(startX + index * spacing, 0, 36, 44, 0x1c2554)
        .setStrokeStyle(2, 0x6c7fb8);
      const label = this.add
        .text(startX + index * spacing, 0, '', { fontSize: '28px', color: '#ffd23f' })
        .setOrigin(0.5);
      this.wordContainer.add([box, label]);
      this.letterTexts.push(label);
    });

    this.refreshLetterDisplay();
  }

  refreshLetterDisplay() {
    const word = this.round.word;
    this.letterTexts.forEach((label, index) => {
      label.setText(index < this.round.letterIndex ? word[index] : '');
    });
  }

  handleKeyDown(event) {
    if (this.overlay) return;
    if (!/^[a-zA-Z]$/.test(event.key)) return;

    const result = this.round.submitKey(event.key);

    if (result.correct) {
      playCorrect();
      this.refreshLetterDisplay();
      this.tweens.add({ targets: this.rocket, y: this.rocket.y - 10, yoyo: true, duration: 150 });
      this.spawnStarBurst();

      if (result.wordComplete) {
        this.progressText.setText(`${this.round.wordsSolved} / 8`);
      }

      if (result.roundComplete) {
        playFanfare();
        addStars(1);
        this.showLevelComplete();
      } else if (result.wordComplete) {
        this.emojiText.setText(this.round.emoji);
        this.renderWord();
        this.keyboard.highlight(this.round.targetLetter);
      } else {
        this.keyboard.highlight(this.round.targetLetter);
      }
    } else {
      playWrong();
      this.tweens.add({
        targets: this.wordContainer,
        x: this.wordContainer.x + 8,
        duration: 60,
        yoyo: true,
        repeat: 3,
      });
    }
  }

  spawnStarBurst() {
    for (let i = 0; i < 5; i += 1) {
      const star = this.add.text(400, 290, '\u{2B50}', { fontSize: '24px' }).setOrigin(0.5);
      this.tweens.add({
        targets: star,
        x: 400 + Phaser.Math.Between(-120, 120),
        y: 290 - Phaser.Math.Between(40, 120),
        alpha: 0,
        duration: 500,
        onComplete: () => star.destroy(),
      });
    }
  }

  showLevelComplete() {
    this.overlay = new LevelCompleteOverlay(this, {
      onPlayAgain: () => this.scene.restart(),
      onBackToMenu: () => this.scene.start('MainMenuScene'),
    });
  }
}
```

- [ ] **Step 2: Modify `src/main.js` to boot directly into WordScene for this verification pass**

```js
import Phaser from 'phaser';
import WordScene from './scenes/WordScene.js';

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: 'game-container',
  backgroundColor: '#0b1130',
  scene: [WordScene],
};

new Phaser.Game(config);
```

- [ ] **Step 3: Manually verify in a real browser**

Run: `npm run dev`

Checklist:
- A word's illustrative emoji and empty letter boxes appear; the first letter's key is highlighted on the on-screen keyboard.
- Pressing the correct next letter: chime plays, rocket bounces, stars burst, the letter box fills in, and the keyboard highlight moves to the next letter.
- Pressing a wrong letter: soft blip plays, the word boxes shake, nothing advances.
- Completing a word: word counter increments (e.g. `1 / 8`), a new word (new emoji + empty boxes) loads.
- After 8 words: fanfare plays, level-complete overlay appears, "Play Again" restarts with a fresh word set.

Stop the dev server once verified.

- [ ] **Step 4: Commit**

```bash
git add src/scenes/WordScene.js src/main.js
git commit -m "Wire up Words mode gameplay scene"
```

---

## Task 13: MainMenuScene — title, star count, and mode selection

**Files:**
- Create: `src/scenes/MainMenuScene.js`
- Modify: `src/main.js`

- [ ] **Step 1: Write `src/scenes/MainMenuScene.js`**

```js
import Phaser from 'phaser';
import { getStars } from '../util/storage.js';
import { playClick } from '../audio/sfx.js';

export default class MainMenuScene extends Phaser.Scene {
  constructor() {
    super('MainMenuScene');
  }

  create() {
    this.add
      .text(400, 100, '\u{1F680} Space Typing Adventure', { fontSize: '32px', color: '#ffffff' })
      .setOrigin(0.5);

    this.add
      .text(400, 160, `\u{2B50} x ${getStars()}`, { fontSize: '22px', color: '#ffd23f' })
      .setOrigin(0.5);

    const lettersBtn = this.add
      .text(400, 260, '\u{1F524} Letters', {
        fontSize: '28px',
        color: '#0b1130',
        backgroundColor: '#8fd3ff',
        padding: { x: 24, y: 12 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    lettersBtn.on('pointerdown', () => {
      playClick();
      this.scene.start('LetterScene');
    });

    const wordsBtn = this.add
      .text(400, 340, '\u{1F4DD} Words', {
        fontSize: '28px',
        color: '#0b1130',
        backgroundColor: '#8fd3ff',
        padding: { x: 24, y: 12 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    wordsBtn.on('pointerdown', () => {
      playClick();
      this.scene.start('WordScene');
    });
  }
}
```

- [ ] **Step 2: Modify `src/main.js` to register the final scene list**

```js
import Phaser from 'phaser';
import MainMenuScene from './scenes/MainMenuScene.js';
import LetterScene from './scenes/LetterScene.js';
import WordScene from './scenes/WordScene.js';

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: 'game-container',
  backgroundColor: '#0b1130',
  scene: [MainMenuScene, LetterScene, WordScene],
};

new Phaser.Game(config);
```

- [ ] **Step 3: Manually verify the full flow in a real browser**

Run: `npm run dev`

Checklist:
- App opens on the main menu showing the title and `⭐ x 0` (assuming no prior stars in this browser's localStorage — clear it first if needed via devtools).
- Click "🔤 Letters", play a full round to completion, click "Back to Menu" from the overlay — menu now shows `⭐ x 1`.
- Click "📝 Words", play a full round to completion, click "Back to Menu" — menu now shows `⭐ x 2`.
- Reload the page (F5) — menu still shows `⭐ x 2`, confirming the star total survives a reload via `localStorage`.

Stop the dev server once verified.

- [ ] **Step 4: Commit**

```bash
git add src/scenes/MainMenuScene.js src/main.js
git commit -m "Wire up main menu with star count and mode selection"
```

---

## Task 14: README

**Files:**
- Create: `README.md`

- [ ] **Step 1: Write `README.md`**

```markdown
# Space Typing Adventure

A space-themed typing practice game for kids just learning the keyboard.
Two modes: **Letters** (find each letter A-Z on the keyboard) and **Words**
(type simple 3-4 letter words, e.g. cat, dog, sun).

## Running it

\`\`\`bash
npm install
npm run dev
\`\`\`

This opens the game in your browser. Play with a physical keyboard — the
on-screen keyboard just shows you which key to press next.

## Other commands

- `npm run build` — produce a static `dist/` build you can share or host anywhere.
- `npm run preview` — preview the production build locally.
- `npm test` — run the automated tests for the game logic.
```

- [ ] **Step 2: Commit**

```bash
git add README.md
git commit -m "Add README with setup and run instructions"
```

---

## Task 15: Full test suite and production build check

**Files:** none (verification only)

- [ ] **Step 1: Run the full unit test suite**

Run: `npm test`
Expected: all test files pass — `Test Files 6 passed`, with individual test counts for `storage.test.js` (3), `shuffleBag.test.js` (2), `words.test.js` (3), `keyboardLayout.test.js` (1), `letterRound.test.js` (4), `wordRound.test.js` (4) — 17 tests total, 0 failed.

- [ ] **Step 2: Run a production build**

Run: `npm run build`
Expected: `✓ built in ...` with no errors, `dist/` produced.

- [ ] **Step 3: If any check fails, fix the root cause and re-run**

Re-run the specific failing `npx vitest run <path>` or `npm run build` until it passes, then commit the fix with a message describing what was wrong (e.g. `git commit -m "Fix off-by-one in wordRound completion check"`).

- [ ] **Step 4: Confirm working tree is clean**

Run: `git status`
Expected: `nothing to commit, working tree clean` (all prior task commits already captured every change).
