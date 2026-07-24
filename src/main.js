import Phaser from 'phaser';
import MainMenuScene from './scenes/MainMenuScene.js';
import LetterScene from './scenes/LetterScene.js';
import WordScene from './scenes/WordScene.js';

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: 'game-container',
  backgroundColor: '#0b1130',
  scene: [MainMenuScene, LetterScene, WordScene],
};

new Phaser.Game(config);
