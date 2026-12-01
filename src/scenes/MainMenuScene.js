import Phaser from 'phaser';
import { COLORS, FONT_FAMILY } from '../config.js';
import { createButton } from '../ui/Button.js';
import { addStarfield, addAtom } from '../ui/background.js';

// Dev shortcut: open http://localhost:5173/?scene=Chapter2 to jump straight
// to a scene while working on it. Only active in `npm run dev`.
let devJumpDone = false;

export default class MainMenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MainMenu' });
  }

  create() {
    const jumpTo = new URLSearchParams(window.location.search).get('scene');
    if (import.meta.env.DEV && jumpTo && !devJumpDone) {
      devJumpDone = true;
      this.scene.start(jumpTo);
      return;
    }

    const { width, height } = this.scale;
    const cx = width / 2;

    addStarfield(this);
    addAtom(this, cx, height * 0.28, 110);

    const title = this.add
      .text(cx, height * 0.52, 'Exploring Quantum', {
        fontFamily: FONT_FAMILY,
        fontSize: '72px',
        fontStyle: 'bold',
        color: COLORS.text,
      })
      .setOrigin(0.5)
      .setShadow(0, 0, '#4de1ff', 18, true, true);

    this.add
      .text(cx, height * 0.52 + 60, 'A journey into the world of the very small', {
        fontFamily: FONT_FAMILY,
        fontSize: '22px',
        color: COLORS.textMuted,
      })
      .setOrigin(0.5);

    // Credits at the bottom of the screen
    this.add
      .text(cx, height - 30, 'by Arsen and Merey', {
        fontFamily: FONT_FAMILY,
        fontSize: '18px',
        color: COLORS.textMuted,
      })
      .setOrigin(0.5);

    // Gentle "breathing" glow on the title
    this.tweens.add({
      targets: title,
      alpha: 0.85,
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    createButton(this, cx, height * 0.8, 'Play', () => {
      this.cameras.main.fadeOut(250, 5, 6, 15);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('ChapterSelect');
      });
    });

    this.cameras.main.fadeIn(300, 5, 6, 15);
  }
}
