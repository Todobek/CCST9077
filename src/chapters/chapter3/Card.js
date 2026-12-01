import Phaser from 'phaser';
import { tweenAsync } from '../../ui/anim.js';
import { TRIM, fitArt } from '../../ui/art.js';

export const CARD_W = 110;
export const CARD_H = 156;
export const ARROW_UP_COLOR = 0x4de1ff;
export const ARROW_DOWN_COLOR = 0xffb84d;

/** Draws an arrow pointing UP, centred on (0, 0). Rotate the container 180° to point down. */
export function drawArrow(g, color, length = 70) {
  const half = length / 2;
  g.fillStyle(color, 1);
  g.fillRect(-5, -half + 18, 10, length - 18);
  g.fillTriangle(0, -half, -16, -half + 22, 16, -half + 22);
}

/** A standalone arrow (used for the interference animation). dir: +1 up, −1 down. */
export function createArrow(scene, x, y, dir, length = 70) {
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  drawArrow(g, dir > 0 ? ARROW_UP_COLOR : ARROW_DOWN_COLOR, length);
  c.add(g);
  c.angle = dir > 0 ? 0 : 180;
  return c;
}

/**
 * One playing card. Uses textures loaded in Chapter3Scene.preload():
 * 'c3-card-back', 'c3-card-red', 'c3-card-black'.
 */
export default class Card extends Phaser.GameObjects.Container {
  constructor(scene, x, y, color) {
    super(scene, x, y);
    this.back = fitArt(scene.add.image(0, 0, 'c3-card-back', TRIM), CARD_W, CARD_H);
    this.face = scene.add.image(0, 0, 'c3-card-back', TRIM).setVisible(false);

    // Arrow showing this card's hidden quantum amplitude (+1 up / −1 down).
    this.arrow = scene.add.container(0, 0).setVisible(false);
    this.arrowUp = scene.add.graphics();
    this.arrowDown = scene.add.graphics().setAlpha(0);
    drawArrow(this.arrowUp, ARROW_UP_COLOR);
    drawArrow(this.arrowDown, ARROW_DOWN_COLOR);
    this.arrow.add([this.arrowUp, this.arrowDown]);

    this.add([this.back, this.face, this.arrow]);

    this.setSize(CARD_W, CARD_H);
    this.setInteractive();
    this.clickable = false;
    this.onClick = null;
    this.on('pointerup', () => this.clickable && this.onClick?.());
    this.on('pointerover', () => this.clickable && this.setScale(1.06));
    this.on('pointerout', () => this.setScale(1));

    scene.add.existing(this);
    this.setColor(color);
  }

  setColor(color) {
    this.color = color;
    fitArt(this.face.setTexture(`c3-card-${color}`, TRIM), CARD_W, CARD_H);
    this.faceUp = false;
    this.back.setVisible(true);
    this.face.setVisible(false);
    this.hideArrow();
    this.setAlpha(1).setScale(1).setAngle(0);
    return this;
  }

  setClickable(clickable, onClick = this.onClick) {
    this.clickable = clickable;
    this.onClick = onClick;
    this.input.cursor = clickable ? 'pointer' : 'default';
    if (!clickable) this.setScale(1);
    return this;
  }

  async flip() {
    if (this.faceUp) return;
    this.faceUp = true;
    this.setClickable(false);
    await tweenAsync(this.scene, { targets: this, scaleX: 0, duration: 120 });
    this.back.setVisible(false);
    this.face.setVisible(true);
    this.arrow.setVisible(false);
    await tweenAsync(this.scene, { targets: this, scaleX: 1, duration: 120 });
  }

  /** Show an up arrow (pops in). */
  async showArrow() {
    this.arrow.setVisible(true).setScale(0).setAngle(0);
    this.arrowUp.setAlpha(1);
    this.arrowDown.setAlpha(0);
    await tweenAsync(this.scene, { targets: this.arrow, scale: 1, duration: 250, ease: 'Back.easeOut' });
  }

  /** Turn the arrow to point down (or back up). */
  async flipArrow() {
    const down = this.arrow.angle === 0;
    this.scene.tweens.add({ targets: this.arrowUp, alpha: down ? 0 : 1, duration: 350 });
    this.scene.tweens.add({ targets: this.arrowDown, alpha: down ? 1 : 0, duration: 350 });
    await tweenAsync(this.scene, { targets: this.arrow, angle: down ? 180 : 0, duration: 350 });
  }

  hideArrow() {
    this.arrow.setVisible(false);
    return this;
  }
}
