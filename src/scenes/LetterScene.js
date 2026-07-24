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
