import Phaser from 'phaser';
import { COLORS, FONT_FAMILY } from '../../config.js';

export const BLOCK_W = 230;
export const BLOCK_H = 56;

/**
 * A draggable algorithm block for Round 2.
 * The scene listens for `onDrop(block)` and decides where it goes.
 * A simple click (no drag) also calls onDrop, so blocks can be placed by clicking.
 */
export default class Block extends Phaser.GameObjects.Container {
  constructor(scene, x, y, { id, label, color }, onDrop) {
    super(scene, x, y);
    this.id = id;
    this.homeX = x;
    this.homeY = y;
    this.onDrop = onDrop;
    this.locked = false;

    const g = scene.add.graphics();
    g.fillStyle(color, 1);
    g.fillRoundedRect(-BLOCK_W / 2, -BLOCK_H / 2, BLOCK_W, BLOCK_H, 12);
    g.lineStyle(2, 0xffffff, 0.35);
    g.strokeRoundedRect(-BLOCK_W / 2, -BLOCK_H / 2, BLOCK_W, BLOCK_H, 12);
    const text = scene.add
      .text(0, 0, label, { fontFamily: FONT_FAMILY, fontSize: '19px', fontStyle: 'bold', color: '#ffffff', align: 'center' })
      .setOrigin(0.5);
    this.add([g, text]);

    this.setSize(BLOCK_W, BLOCK_H);
    this.setInteractive({ cursor: 'grab' });
    scene.input.setDraggable(this);

    this.on('dragstart', () => {
      if (this.locked) return;
      this.setDepth(50).setScale(1.05);
    });
    this.on('drag', (_pointer, x, y) => {
      if (!this.locked) this.setPosition(x, y);
    });
    this.on('dragend', () => {
      if (this.locked) return;
      this.setScale(1);
      this.onDrop(this);
    });

    scene.add.existing(this);
  }

  /** True if the block was released without really moving (a click). */
  get wasClicked() {
    return Phaser.Math.Distance.Between(this.x, this.y, this.homeX, this.homeY) < 8;
  }

  moveTo(x, y) {
    this.scene.tweens.add({ targets: this, x, y, duration: 200, ease: 'Sine.easeOut' });
  }

  goHome() {
    this.setDepth(0);
    this.moveTo(this.homeX, this.homeY);
  }

  setLocked(locked) {
    this.locked = locked;
    this.input.cursor = locked ? 'default' : 'grab';
    if (this.input) this.scene.input.setDraggable(this, !locked);
    return this;
  }

  reset() {
    this.setLocked(false);
    this.setDepth(0).setScale(1).setAlpha(1);
    this.setPosition(this.homeX, this.homeY);
  }
}
