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
