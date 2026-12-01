// Chapter 4 – generated with AI assistance from chapter4-clock-swarm-spec.md
import Phaser from 'phaser';
import { BOARD } from './ClockBoard.js';

/**
 * The Stage 3 "noise storm" over the clock tray. Cosmetic only: a dark purple
 * tint (under the clocks) and flickering static (over them). The displayed
 * numbers never depend on it.
 *
 *   const storm = new NoiseStorm(scene);  storm.start();  storm.update(time) every frame.
 */
export default class NoiseStorm {
  constructor(scene) {
    this.scene = scene;
    this.active = false;
    const { x, y, w, h } = BOARD.tray;
    this.rect = { x: x + 4, y: y + 34, w: w - 8, h: h - 64 };

    this.tint = scene.add.rectangle(x, y, w, h, 0x2a0b45, 0).setOrigin(0).setDepth(1);
    this.staticG = scene.add.graphics().setDepth(4);
    this.lastDraw = 0;
  }

  start() {
    this.active = true;
    this.scene.tweens.add({ targets: this.tint, fillAlpha: 0.55, duration: 900 });
  }

  update(time) {
    if (!this.active || time - this.lastDraw < 70) return; // ~14 redraws per second looks like static
    this.lastDraw = time;
    const { x, y, w, h } = this.rect;
    const g = this.staticG.clear();
    for (let i = 0; i < 70; i++) {
      const px = x + Math.random() * w;
      const py = y + Math.random() * h;
      g.fillStyle(Math.random() < 0.5 ? 0xffffff : 0xb48cff, Phaser.Math.FloatBetween(0.08, 0.35));
      if (Math.random() < 0.15) g.fillRect(px, py, Phaser.Math.Between(10, 40), 1.5); // streak
      else g.fillRect(px, py, 2, 2);
    }
  }
}
