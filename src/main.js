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
