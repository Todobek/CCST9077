import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS } from './config.js';

import MainMenuScene from './scenes/MainMenuScene.js';
import ChapterSelectScene from './scenes/ChapterSelectScene.js';

import Chapter1Scene from './chapters/chapter1/Chapter1Scene.js';
import Chapter2Scene from './chapters/chapter2/Chapter2Scene.js';
import Chapter3Scene from './chapters/chapter3/Chapter3Scene.js';
import Chapter4Scene from './chapters/chapter4/Chapter4Scene.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: COLORS.background,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  // The first scene in this list starts automatically.
  scene: [
    MainMenuScene,
    ChapterSelectScene,
    Chapter1Scene,
    Chapter2Scene,
    Chapter3Scene,
    Chapter4Scene,
  ],
};

const game = new Phaser.Game(config);

// Handy for debugging in the browser console during `npm run dev` (e.g. game.scene.getScenes(true)).
if (import.meta.env.DEV) window.game = game;

export default game;
