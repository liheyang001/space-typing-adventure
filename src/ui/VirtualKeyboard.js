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
