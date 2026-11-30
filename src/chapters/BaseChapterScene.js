import Phaser from 'phaser';
import { COLORS, FONT_FAMILY } from '../config.js';
import { CHAPTERS } from '../data/chapters.js';
import { createButton } from '../ui/Button.js';
import { addStarfield } from '../ui/background.js';

/**
 * Shared setup for every chapter: background, chapter title in the corner,
 * and a "Back to chapters" button. Chapter scenes extend this class.
 *
 * Helpers available inside a chapter:
 *   this.chapter          → its entry from src/data/chapters.js
 *   this.exitToChapters() → fade out and return to Chapter Select
 *   this.exitToMenu()     → fade out and return to the Main Menu
 */
export default class BaseChapterScene extends Phaser.Scene {
  constructor(key) {
    super({ key });
    this.chapter = CHAPTERS.find((c) => c.key === key);
  }

  create() {
    const { width } = this.scale;

    addStarfield(this, 80);

    this.add
      .text(width - 30, 30, `Chapter ${this.chapter.number}: ${this.chapter.title}`, {
        fontFamily: FONT_FAMILY,
        fontSize: '20px',
        color: COLORS.textMuted,
      })
      .setOrigin(1, 0)
      .setDepth(100);

    createButton(this, 100, 45, '← Chapters', () => this.exitToChapters(), {
      width: 170,
      height: 46,
      fontSize: 20,
    }).setDepth(100);

    this.cameras.main.fadeIn(250, 5, 6, 15);
  }

  exitToChapters() {
    this.fadeTo('ChapterSelect');
  }

  exitToMenu() {
    this.fadeTo('MainMenu');
  }

  fadeTo(key) {
    this.cameras.main.fadeOut(200, 5, 6, 15);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(key));
  }
}
