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
