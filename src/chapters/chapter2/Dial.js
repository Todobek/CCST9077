import Phaser from 'phaser';
import { COLORS, FONT_FAMILY } from '../../config.js';
import { fitArt } from '../../ui/art.js';
import { ANGLE_STEP, normalizeAngle } from './simulation.js';

const SIZE = 60; // polarizer picture size
export const PIVOT = 'pivot';

/**
 * Add a square 'pivot' frame to the polarizer texture, centred on its round filter
 * (not on the whole drawing, which also has a pointer nub on top). Rotating that
 * frame turns the filter in place instead of wobbling. Call once in create().
 * The circle is found from the drawing: its widest row gives the centre x and the
 * radius, and the centre y is the bottom edge minus the radius.
 */
export function addPivotFrame(scene, key) {
  const tex = scene.textures.get(key);
  if (!tex || tex.key === '__MISSING' || tex.has(PIVOT)) return; // already done (e.g. on replay)

  const src = tex.getSourceImage();
  const { width: w, height: h } = src;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(src, 0, 0);
  const data = ctx.getImageData(0, 0, w, h).data;
  const solid = (x, y) => data[(y * w + x) * 4 + 3] > 20;

  let minX = w, minY = h, maxX = -1, maxY = -1;
  let widest = { w: -1, a: 0, b: 0 };
  for (let y = 0; y < h; y++) {
    let a = -1, b = -1;
    for (let x = 0; x < w; x++) {
      if (!solid(x, y)) continue;
      if (a < 0) a = x;
      b = x;
    }
    if (a < 0) continue;
    minX = Math.min(minX, a);
    maxX = Math.max(maxX, b);
    minY = Math.min(minY, y);
    maxY = y;
    if (b - a > widest.w) widest = { w: b - a, a, b };
  }
  if (maxX < 0) return tex.add(PIVOT, 0, 0, 0, w, h);

  const cx = (widest.a + widest.b) / 2;
  const cy = maxY - widest.w / 2;
  let half = Math.ceil(Math.max(cx - minX, maxX - cx, cy - minY, maxY - cy)) + 1;
  half = Math.min(half, cx, cy, w - cx, h - cy); // stay inside the image
  tex.add(PIVOT, 0, Math.round(cx - half), Math.round(cy - half), Math.round(half * 2), Math.round(half * 2));
}

/**
 * A rotatable polarizer with − / + buttons (7.5° steps) and the angle shown next to it.
 * Uses the 'c2-polarizer' texture loaded in Chapter2Scene.preload(), drawn with its
 * slits vertical at 0° (addPivotFrame must have been called first).
 *
 *   new Dial(scene, x, y, { angle: 0, onChange: (deg) => ... })
 */
export default class Dial extends Phaser.GameObjects.Container {
  constructor(scene, x, y, { angle = 0, onChange } = {}) {
    super(scene, x, y);
    this.onChange = onChange;
    this.enabled = true;

    this.glow = scene.add.circle(0, 0, SIZE / 2 + 8, 0x4de1ff, 0.35).setVisible(false);
    this.filter = fitArt(scene.add.image(0, 0, 'c2-polarizer', PIVOT), SIZE, SIZE);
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
