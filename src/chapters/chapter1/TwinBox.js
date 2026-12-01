import Phaser from 'phaser';
import { COLORS, FONT_FAMILY } from '../../config.js';
import { tweenAsync } from '../../ui/anim.js';
import { TRIM, fitArt } from '../../ui/art.js';
import { sideName } from './simulation.js';

const W = 110;
const H = 92;
const BALL_SIZE = 28;

// Where things sit inside box_open.png, as fractions of the drawing's visible
// area (0 = left/top edge, 1 = right/bottom edge). Update these if the open box
// is redrawn with the compartments in a different place.
const BALL_SPOTS = {
  L: { x: 0.29, y: 0.51 }, // centre of the left compartment
  R: { x: 0.68, y: 0.51 }, // centre of the right compartment
};
const TRAY = { x: 0.1, y: 0.35, w: 0.78, h: 0.52 }; // the inside of the box (covered when hidden)

/**
 * One magic box. Uses the textures loaded in Chapter1Scene.preload():
 * 'c1-box-closed', 'c1-box-open', 'c1-ball'.
 */
export default class TwinBox extends Phaser.GameObjects.Container {
  constructor(scene, x, y) {
    super(scene, x, y);

    this.closedImg = fitArt(scene.add.image(0, 0, 'c1-box-closed', TRIM), W, H);
    this.openImg = fitArt(scene.add.image(0, 0, 'c1-box-open', TRIM), W, H).setVisible(false);
    this.ball = fitArt(scene.add.image(0, 0, 'c1-ball', TRIM), BALL_SIZE, BALL_SIZE).setVisible(false);
    this.ballScale = this.ball.scale;

    // Convert a 0–1 position inside the open-box drawing to a position in this container.
    const ow = this.openImg.displayWidth;
    const oh = this.openImg.displayHeight;
    const toLocal = (fx, fy) => ({ x: (fx - 0.5) * ow, y: (fy - 0.5) * oh });
    this.ballSpots = { L: toLocal(BALL_SPOTS.L.x, BALL_SPOTS.L.y), R: toLocal(BALL_SPOTS.R.x, BALL_SPOTS.R.y) };
    const trayTopLeft = toLocal(TRAY.x, TRAY.y);
    const trayW = TRAY.w * ow;
    const trayH = TRAY.h * oh;

    // Shown over the box when the result is hidden from the player (Alice's boxes in Round 2).
    this.cover = scene.add.container(trayTopLeft.x + trayW / 2, trayTopLeft.y + trayH / 2).setVisible(false);
    const coverBg = scene.add.graphics();
    coverBg.fillStyle(0x2a2f55, 1);
    coverBg.fillRoundedRect(-trayW / 2, -trayH / 2, trayW, trayH, 6);
    const coverText = scene.add
      .text(0, 0, '?', { fontFamily: FONT_FAMILY, fontSize: '28px', fontStyle: 'bold', color: COLORS.textMuted })
      .setOrigin(0.5);
    this.cover.add([coverBg, coverText]);

    this.sideLabel = scene.add
      .text(0, H / 2 + 3, '', { fontFamily: FONT_FAMILY, fontSize: '15px', color: COLORS.textMuted })
      .setOrigin(0.5, 0);

    this.add([this.closedImg, this.openImg, this.ball, this.cover, this.sideLabel]);

    this.setSize(W, H);
    this.setInteractive(); // container hit area = its size, centred
    this.clickable = false;
    this.onClick = null;
    this.on('pointerup', () => this.clickable && this.onClick?.());
    this.on('pointerover', () => this.clickable && this.setScale(1.07));
    this.on('pointerout', () => this.setScale(1));

    scene.add.existing(this);
    this.reset();
  }

  setClickable(clickable, onClick = this.onClick) {
    this.clickable = clickable;
    this.onClick = onClick;
    this.input.cursor = clickable ? 'pointer' : 'default';
    if (!clickable) this.setScale(1);
    return this;
  }

  reset() {
    this.isOpen = false;
    this.side = null;
    this.hidden = false;
    this.closedImg.setVisible(true);
    this.openImg.setVisible(false);
    this.ball.setVisible(false);
    this.cover.setVisible(false).setAlpha(1);
    this.sideLabel.setText('');
    this.setAngle(0).setScale(1);
    this.setClickable(false, null);
  }

  /** Open the box and show the ball on `side` ('L' or 'R'). hidden = keep the result covered. */
  async open(side, { hidden = false } = {}) {
    this.isOpen = true;
    this.side = side;
    this.hidden = hidden;
    this.setClickable(false);

    await tweenAsync(this.scene, { targets: this, scaleY: 0.85, duration: 90 });
    this.closedImg.setVisible(false);
    this.openImg.setVisible(true);
    await tweenAsync(this.scene, { targets: this, scaleY: 1, duration: 140, ease: 'Back.easeOut' });

    this.ball
      .setPosition(this.ballSpots[side].x, this.ballSpots[side].y)
      .setScale(0)
      .setVisible(true);

    if (hidden) {
      this.cover.setVisible(true);
      this.sideLabel.setText('hidden');
      return;
    }

    this.sideLabel.setText(sideName(side));
    await tweenAsync(this.scene, {
      targets: this.ball,
      scale: this.ballScale,
      duration: 220,
      ease: 'Back.easeOut',
    });
  }

  /** Remove the cover from a hidden result. */
  async reveal() {
    if (!this.hidden) return;
    this.hidden = false;
    this.sideLabel.setText(sideName(this.side));
    this.ball.setScale(this.ballScale);
    await tweenAsync(this.scene, { targets: this.cover, alpha: 0, duration: 250 });
    this.cover.setVisible(false);
  }

  /** The "big shake" Alice can do before opening. */
  async shake() {
    const label = this.scene.add
      .text(this.x, this.y - H / 2 - 6, 'SHAKE!', {
        fontFamily: FONT_FAMILY,
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#ffb84d',
      })
      .setOrigin(0.5, 1);
    this.scene.tweens.add({ targets: label, y: label.y - 20, alpha: 0, delay: 400, duration: 500, onComplete: () => label.destroy() });

    await tweenAsync(this.scene, {
      targets: this,
      angle: { from: -14, to: 14 },
      duration: 55,
      yoyo: true,
      repeat: 5,
    });
    this.setAngle(0);
  }
}
