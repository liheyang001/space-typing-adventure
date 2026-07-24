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
