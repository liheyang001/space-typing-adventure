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
