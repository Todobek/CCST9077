// Chapter 4 – generated with AI assistance from chapter4-clock-swarm-spec.md
import { COLORS, FONT_FAMILY } from '../../config.js';
import { createTag } from './Tag.js';
import { METER_MAX, formatPrecision, meetsTarget } from './simulation.js';
import { TEXT } from './text.js';

const PASS_COLOR = 0x3ddc84;
const PASS_TEXT = '#5be3a0';

// Right-hand column of the screen
const M = {
  cx: 1070,
  titleY: 108,
  captionY: 132,
  barX: 1050,
  barW: 40,
  top: 152,
  bottom: 410,
  readoutY: 442,
  statusY: 476,
  hintTagY: 504,
  hintY: 518,
};

/**
 * Vertical precision meter, linear 0× to 20×, with a labelled target line.
 * Blue below the target, green with "Target reached ✓" at or above it.
 *
 *   meter.setTarget(10);
 *   meter.setValue(precision);           // animates the bar (300 ms)
 *   meter.setValue(2.71, 1500);          // slower, for the storm drop
 *   meter.setHint('science', '...');     // small tagged line under the readout ('' to hide)
 */
export default class PrecisionMeter {
  constructor(scene) {
    this.scene = scene;
    this.value = 0;
    this.shown = { v: 0 }; // what the bar currently shows (tweened)
    this.target = 10;
    this.hintItems = [];

    const text = (x, y, str, style = {}) =>
      scene.add.text(x, y, str, { fontFamily: FONT_FAMILY, fontSize: '15px', color: COLORS.textMuted, ...style });

    // Title + SIMPLIFIED SIMULATION tag + caption
    const title = text(0, M.titleY, TEXT.meter.title, { fontSize: '18px', fontStyle: 'bold', color: COLORS.text }).setOrigin(0, 0.5);
    const tag = createTag(scene, 0, M.titleY, 'sim');
    const w = title.width + 10 + tag.width;
    title.x = M.cx - w / 2;
    tag.x = title.x + title.width + 10;
    text(M.cx, M.captionY, TEXT.meter.caption, { fontSize: '14px' }).setOrigin(0.5);

    // Scale
    const g = scene.add.graphics();
    g.fillStyle(COLORS.panel, 1).fillRoundedRect(M.barX, M.top, M.barW, M.bottom - M.top, 6);
    g.lineStyle(2, COLORS.panelBorder, 1).strokeRoundedRect(M.barX, M.top, M.barW, M.bottom - M.top, 6);
    for (let v = 0; v <= METER_MAX; v += 5) {
      const y = this.yFor(v);
      g.lineStyle(2, COLORS.panelBorder, 1).lineBetween(M.barX - 8, y, M.barX, y);
      text(M.barX - 12, y, `${v}×`, { fontSize: '13px' }).setOrigin(1, 0.5);
    }

    this.fill = scene.add.graphics();
    this.targetLine = scene.add.graphics();
    this.targetText = text(M.barX + M.barW + 14, 0, '', { fontSize: '14px', fontStyle: 'bold', color: COLORS.text }).setOrigin(0, 0.5);

    this.readout = text(M.cx, M.readoutY, '', { fontSize: '36px', fontStyle: 'bold', color: COLORS.text }).setOrigin(0.5);
    this.status = text(M.cx, M.statusY, '', { fontSize: '17px', fontStyle: 'bold' }).setOrigin(0.5);

    this.setTarget(this.target);
    this.setValue(0, 0);
  }

  yFor(v) {
    const p = Math.max(0, Math.min(1, v / METER_MAX));
    return M.bottom - p * (M.bottom - M.top);
  }

  get passing() {
    return meetsTarget(this.value, this.target);
  }

  setTarget(target) {
    this.target = target;
    const y = this.yFor(target);
    this.targetLine.clear();
    this.targetLine.lineStyle(3, 0xffffff, 0.9);
    for (let x = M.barX - 14; x < M.barX + M.barW + 10; x += 10) this.targetLine.lineBetween(x, y, Math.min(x + 6, M.barX + M.barW + 10), y);
    this.targetText.setText(TEXT.meter.target(`${target}×`)).setY(y); // "10×", "5.5×"
    this.refresh();
  }

  setValue(value, duration = 300) {
    this.value = value;
    this.scene.tweens.killTweensOf(this.shown);
    if (duration > 0) {
      this.scene.tweens.add({
        targets: this.shown,
        v: value,
        duration,
        ease: duration > 600 ? 'Cubic.easeIn' : 'Sine.easeOut',
        onUpdate: () => this.drawFill(),
      });
    } else {
      this.shown.v = value;
    }
    this.refresh();
  }

  /** Readout and status always show the exact value; only the bar animates. */
  refresh() {
    const pass = this.passing;
    this.readout.setText(formatPrecision(this.value)).setColor(pass ? PASS_TEXT : COLORS.text);
    this.status.setText(pass ? TEXT.meter.reached : TEXT.meter.notReached).setColor(pass ? PASS_TEXT : COLORS.textMuted);
    this.drawFill();
  }

  drawFill() {
    const color = this.passing ? PASS_COLOR : COLORS.primary;
    const y = this.yFor(this.shown.v);
    this.fill.clear();
    if (M.bottom - y < 1) return;
    this.fill.fillStyle(color, 1).fillRoundedRect(M.barX + 4, y, M.barW - 8, M.bottom - y - 2, 4);
  }

  /** Small tagged line under the readout. setHint(null) hides it. */
  setHint(tag, str) {
    this.scene.tweens.killTweensOf(this.hintItems);
    this.hintItems.forEach((o) => o.destroy());
    this.hintItems = [];
    if (!tag || !str) return;
    const t = createTag(this.scene, M.cx, M.hintTagY, tag, 0.5);
    const s = this.scene.add
      .text(M.cx, M.hintY, str, {
        fontFamily: FONT_FAMILY,
        fontSize: '15px',
        color: COLORS.text,
        align: 'center',
        wordWrap: { width: 320 },
      })
      .setOrigin(0.5, 0);
    this.hintItems.push(t, s);
    this.scene.tweens.add({ targets: this.hintItems, alpha: { from: 0, to: 1 }, duration: 250 });
  }
}
