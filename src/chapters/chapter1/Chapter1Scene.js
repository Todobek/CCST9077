import BaseChapterScene from '../BaseChapterScene.js';
import { COLORS, FONT_FAMILY } from '../../config.js';

// ─────────────────────────────────────────────────────────────
//  CHAPTER 1
//
//  This file is the whole chapter. Edit freely:
//   • preload() – load images/sounds. Put files in
//                 public/assets/chapter1/ and load them like:
//                 this.load.image('photon', 'assets/chapter1/photon.png');
//   • create()  – build the chapter. Keep super.create() as the
//                 first line (it adds the background + back button).
//   • update()  – runs every frame, for game logic / animation.
//
//  Title and card description live in src/data/chapters.js.
//  Need extra files (puzzles, dialogue, helpers)? Add them in
//  this folder (src/chapters/chapter1/) and import them here.
// ─────────────────────────────────────────────────────────────

export default class Chapter1Scene extends BaseChapterScene {
  constructor() {
    super('Chapter1'); // must match `key` in src/data/chapters.js
  }

  preload() {
    // this.load.image('example', 'assets/chapter1/example.png');
  }

  create() {
    super.create();

    const { width, height } = this.scale;

    // ── Placeholder content: replace everything below ──────────
    this.add
      .text(width / 2, height / 2 - 30, 'Chapter 1', {
        fontFamily: FONT_FAMILY,
        fontSize: '64px',
        fontStyle: 'bold',
        color: COLORS.text,
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height / 2 + 40, 'Content coming soon. Edit src/chapters/chapter1/Chapter1Scene.js', {
        fontFamily: FONT_FAMILY,
        fontSize: '22px',
        color: COLORS.textMuted,
      })
      .setOrigin(0.5);
    // ───────────────────────────────────────────────────────────
  }

  update(time, delta) {
    // Per-frame logic goes here.
  }
}
