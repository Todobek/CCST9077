import Phaser from 'phaser';
import { COLORS, FONT_FAMILY } from '../../config.js';
import { TRIM, fitArt } from '../../ui/art.js';
import { ANGLE_STEP, normalizeAngle } from './simulation.js';

const SIZE = 60; // polarizer picture size

/**
 * A rotatable polarizer with − / + buttons (7.5° steps) and the angle shown next to it.
 * Uses the 'c2-polarizer' texture loaded in Chapter2Scene.preload().
 *
 *   new Dial(scene, x, y, { angle: 0, onChange: (deg) => ... })
 */
export default class Dial extends Phaser.GameObjects.Container {
  constructor(scene, x, y, { angle = 0, onChange } = {}) {
    super(scene, x, y);
    this.onChange = onChange;
    this.enabled = true;

    this.glow = scene.add.circle(0, 0, SIZE / 2 + 8, 0x4de1ff, 0.35).setVisible(false);
    this.filter = fitArt(scene.add.image(0, 0, 'c2-polarizer', TRIM), SIZE, SIZE);
    this.minus = this.makeStepButton(-56, '−', -ANGLE_STEP);
    this.plus = this.makeStepButton(56, '+', ANGLE_STEP);
    this.label = scene.add
      .text(84, 0, '', { fontFamily: FONT_FAMILY, fontSize: '18px', fontStyle: 'bold', color: COLORS.text })
      .setOrigin(0, 0.5);

    this.add([this.glow, this.filter, this.minus, this.plus, this.label]);
    scene.add.existing(this);
    this.setAngleValue(angle, false, false);
  }

  makeStepButton(x, symbol, delta) {
    const s = this.scene;
    const c = s.add.container(x, 0);
    const bg = s.add.circle(0, 0, 17, COLORS.primary).setStrokeStyle(2, 0xffffff, 0.5);
    const t = s.add
      .text(0, -1, symbol, { fontFamily: FONT_FAMILY, fontSize: '24px', fontStyle: 'bold', color: '#ffffff' })
      .setOrigin(0.5);
    c.add([bg, t]);
    c.setSize(36, 36);
    c.setInteractive({ cursor: 'pointer' });
    c.on('pointerover', () => this.enabled && bg.setFillStyle(COLORS.primaryHover));
    c.on('pointerout', () => bg.setFillStyle(COLORS.primary));
    c.on('pointerup', () => {
      if (!this.enabled) return;
      this.setAngleValue(this.value + delta);
    });
    c.bg = bg;
    return c;
  }

  /** Set the angle (wraps into 0°–172.5°), rotate the filter, notify the scene. */
  setAngleValue(deg, notify = true, animate = true) {
    const prev = this.value ?? deg;
    this.value = normalizeAngle(deg);
    this.label.setText(`${this.value}°`);
    // Turn the picture the short way round (e.g. 0° → 172.5° turns back by 7.5°).
    this.turned = animate ? this.turned + ((((this.value - prev + 90) % 180) + 180) % 180) - 90 : this.value;
    this.scene.tweens.killTweensOf(this.filter);
    if (animate) {
      // Phaser wraps angles to ±180°, so tween by the short difference from where the picture is now.
      const now = this.filter.angle;
      const target = now + ((((this.turned - now + 180) % 360) + 360) % 360) - 180;
      this.scene.tweens.add({ targets: this.filter, angle: target, duration: 150, ease: 'Sine.easeOut' });
    }
    else this.filter.setAngle(this.turned);
    if (notify) this.onChange?.(this.value);
    return this;
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    [this.minus, this.plus].forEach((b) => {
      b.setAlpha(enabled ? 1 : 0.35);
      b.input.cursor = enabled ? 'pointer' : 'default';
      if (!enabled) b.bg.setFillStyle(COLORS.primary);
    });
    return this;
  }

  setGlow(on) {
    this.glow.setVisible(on);
    return this;
  }
}
