import Phaser from 'phaser';
import { COLORS, FONT_FAMILY } from '../../config.js';

const MARK_COLORS = { right: 0x5be3a0, wrong: 0xff6b6b };

/**
 * A small button that flips between 0 and 1 when clicked.
 * `labelFor(value)` decides the text, e.g. v => (v ? '1 · shake' : '0 · open').
 */
export default class BitToggle extends Phaser.GameObjects.Container {
  constructor(scene, x, y, { value = 0, labelFor = String, width = 124, height = 38 } = {}) {
    super(scene, x, y);
    this.w = width;
    this.h = height;
    this.value = value;
    this.labelFor = labelFor;
    this.enabled = true;
    this.mark = null;

    this.bg = scene.add.graphics();
    this.label = scene.add
      .text(0, 0, '', { fontFamily: FONT_FAMILY, fontSize: '18px', fontStyle: 'bold', color: '#ffffff' })
      .setOrigin(0.5);
    this.add([this.bg, this.label]);

    this.setSize(width, height);
    this.setInteractive({ cursor: 'pointer' });
    this.on('pointerup', () => {
      if (!this.enabled) return;
      this.setValue(this.value ? 0 : 1);
    });

    scene.add.existing(this);
    this.redraw();
  }

  setValue(value) {
    this.value = value;
    this.redraw();
    return this;
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    this.input.cursor = enabled ? 'pointer' : 'default';
    this.redraw();
    return this;
  }

  /** 'right' | 'wrong' | null → coloured outline after checking a guess. */
  setMark(mark) {
    this.mark = mark;
    this.redraw();
    return this;
  }

  redraw() {
    const { w, h } = this;
    this.bg.clear();
    this.bg.fillStyle(this.value ? COLORS.primary : COLORS.panel, 1);
    this.bg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
    this.bg.lineStyle(3, this.mark ? MARK_COLORS[this.mark] : COLORS.primary, 1);
    this.bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
    this.label.setText(this.labelFor(this.value));
    this.setAlpha(this.enabled || this.mark ? 1 : 0.75);
  }
}
