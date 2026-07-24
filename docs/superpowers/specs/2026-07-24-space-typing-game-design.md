# Space Typing Adventure — Design Spec

## Purpose

A browser-based typing practice game for a 6-year-old who knows the alphabet
but is not yet familiar with keyboard layout or typing simple words. The game
teaches key-finding first (single letters), then progresses to typing short,
familiar 3-4 letter English words. Space/rocket theme throughout.

## Audience & Constraints

- Player: 6 years old, knows the 26 letters, minimal keyboard familiarity.
- Runs in a desktop/laptop browser (not touch-optimized; typing requires a
  physical keyboard).
- No time pressure, no penalties for wrong input — untimed, low-stress pacing.
- UI copy: English, kept to short simple words/phrases (e.g. "Great job!",
  "Find the letter", "Play Again").

## Tech Stack

- **Phaser 3** game engine + **Vite** for dev server/bundling.
  - `npm install` once, `npm run dev` to play locally, `npm run build` to
    produce a static `dist/` bundle.
- **No external art/audio assets.** Characters/props are rendered as emoji
  text objects (🚀 rocket, ⭐ stars, 🪐 planet, 🐱🐶☀️👒🐷📦☕🛏️🏃 etc. for
  word illustrations). Sound effects are synthesized at runtime with the Web
  Audio API (oscillator + gain envelope) — no audio files to manage, works
  offline, no licensing concerns.
- **Persistence:** `localStorage` stores a single running total of stars
  earned, shown on the main menu.

## Project Structure

```
TypingGame/
  index.html
  package.json
  vite.config.js
  src/
    main.js                 # Phaser game config, scene list
    scenes/
      BootScene.js           # minimal init, goes straight to MainMenu
      MainMenuScene.js        # title, star count, mode buttons
      LetterScene.js          # letter-finding gameplay
      WordScene.js             # word-typing gameplay
    ui/
      VirtualKeyboard.js       # reusable on-screen QWERTY keyboard component
      LevelCompleteOverlay.js   # shared "level complete" celebration panel
    data/
      words.js                 # curated word list with emoji pairings
    audio/
      sfx.js                   # Web Audio synth helpers (correct/wrong/fanfare/click)
    util/
      storage.js                # localStorage get/set star total
```

## Scene Flow

```
BootScene -> MainMenuScene -> LetterScene | WordScene -> LevelCompleteOverlay
                  ^                              |
                  +------------------------------+
```

- **MainMenuScene**: Title, total star count (e.g. "⭐ x 12"), two buttons:
  "🔤 Letters" and "📝 Words".
- **LetterScene**: A round consists of 10 letters, drawn from a shuffled
  A-Z sequence (no immediate repeats; reshuffle once exhausted). Large prompt
  text: "Find the letter: **A**". The on-screen virtual keyboard highlights
  the matching key. Listens for real `keydown` events.
- **WordScene**: A round consists of 8 words drawn randomly (no immediate
  repeat) from `data/words.js`. The word is shown as individual letter boxes
  with the current target letter highlighted; the virtual keyboard highlights
  the same letter. Correct key advances the highlight to the next letter in
  the word; word completion shows its emoji "celebrate" briefly before the
  next word loads.
- **LevelCompleteOverlay**: Shown after a round finishes (10 letters / 8
  words). Rocket-reaches-planet animation, star reward added to the running
  total (persisted), buttons "Play Again" and "Back to Menu".

## Feedback ("Juice")

- **Correct key**: ascending two-note chime; rocket bounces/steps forward;
  a handful of ⭐ emoji tween outward and fade as a lightweight particle
  effect; auto-advances to the next letter/word.
- **Wrong key**: soft low single-note blip; target prompt does a small shake
  tween; no penalty, no error tally — the same target remains until solved.
- **Round complete**: short fanfare arpeggio; rocket-to-planet flight tween;
  exactly 1 star added to the persisted total per completed round.

## Virtual Keyboard Component

A reusable Phaser container (`ui/VirtualKeyboard.js`) laying out a standard
QWERTY grid as key rectangles + letter labels. Exposes a `highlight(letter)`
method that lights up/pulses the matching key. Purely visual guidance — the
child must press the corresponding key on the physical keyboard; clicking
the on-screen keys is not a supported input path for v1.

## Word List Content

`data/words.js` exports ~20-30 common 3-4 letter words paired with a
representative emoji, e.g.:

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
  { word: 'run', emoji: '🏃' },
  { word: 'red', emoji: '🟥' },
  // ...rounded out to ~20-30 entries during implementation
];
```

## Persistence

`util/storage.js` wraps `localStorage` with two functions: `getStars()` and
`addStars(n)`. Only a single running total is stored — no per-letter/word
mastery tracking, no settings. Keeps v1 scope minimal.

## Out of Scope (v1)

- Timed/falling-object gameplay mode (may be considered later).
- Bilingual (Chinese) UI text.
- Per-letter/word error tracking or spaced-repetition logic.
- Touch/on-screen-keyboard-click input path.
- Any account/multi-profile support.

## Verification Plan

Manual verification via `npm run dev` in a real browser during
implementation: play through a full Letters round and a full Words round,
confirm correct/wrong feedback, keyboard highlighting, round-complete
celebration, and that the star total persists across a page reload.
