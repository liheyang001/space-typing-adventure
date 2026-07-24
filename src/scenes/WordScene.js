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
    this.locked = false;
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

  showCompletedWord(word) {
    word.split('').forEach((letter, index) => {
      if (this.letterTexts[index]) this.letterTexts[index].setText(letter);
    });
  }

  handleKeyDown(event) {
    if (this.overlay || this.locked) return;
    if (!/^[a-zA-Z]$/.test(event.key)) return;

    const completedWord = this.round.word;
    const result = this.round.submitKey(event.key);

    if (result.correct) {
      playCorrect();
      this.tweens.add({ targets: this.rocket, y: this.rocket.y - 10, yoyo: true, duration: 150 });
      this.spawnStarBurst();

      if (result.wordComplete) {
        this.showCompletedWord(completedWord);
        this.progressText.setText(`${this.round.wordsSolved} / 8`);
        this.locked = true;

        if (result.roundComplete) {
          playFanfare();
          addStars(1);
          this.time.delayedCall(700, () => this.showLevelComplete());
        } else {
          this.time.delayedCall(700, () => {
            this.locked = false;
            this.emojiText.setText(this.round.emoji);
            this.renderWord();
            this.keyboard.highlight(this.round.targetLetter);
          });
        }
      } else {
        this.refreshLetterDisplay();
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
