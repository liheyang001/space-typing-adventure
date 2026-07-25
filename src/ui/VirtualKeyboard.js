import Phaser from 'phaser';
import { KEYBOARD_ROWS } from './keyboardLayout.js';

const KEY_SIZE = 40;
const KEY_GAP = 6;
const PITCH = KEY_SIZE + KEY_GAP;
// Real QWERTY keyboards stagger each row a quarter/half key further right
// than the one above (Tab/CapsLock/Shift widths), not a full key or more.
const ROW_OFFSET = [0, PITCH * 0.25, PITCH * 0.75];

export default class VirtualKeyboard extends Phaser.GameObjects.Container {
  constructor(scene, x, y) {
    super(scene, x, y);
    scene.add.existing(this);

    this.keyRects = {};

    const firstRowWidth = KEYBOARD_ROWS[0].length * PITCH - KEY_GAP;
    const baseX = -firstRowWidth / 2 + KEY_SIZE / 2;

    KEYBOARD_ROWS.forEach((row, rowIndex) => {
      const startX = baseX + ROW_OFFSET[rowIndex];
      const rowY = rowIndex * PITCH;

      row.forEach((letter, colIndex) => {
        const keyX = startX + colIndex * PITCH;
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
