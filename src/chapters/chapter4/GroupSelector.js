// Chapter 4 – generated with AI assistance from chapter4-clock-swarm-spec.md
import Phaser from 'phaser';
import { COLORS, FONT_FAMILY } from '../../config.js';
import { GROUP_SIZES, groupCount } from './simulation.js';
import { TEXT } from './text.js';

const BTN_W = 104;
const BTN_H = 44;
const GAP = 18;

/**
 * Stage 3: a row of six buttons (1, 2, 4, 5, 10, 20 clocks per entangled group),
 * each with a caption like "5 clocks × 4 groups". The selected one is filled
 * and marked with ✓ (not colour alone).
 *
 *   const sel = new GroupSelector(scene, 440, 520, (k) => ...);
 *   sel.select(20, false);   // set without calling back
 *   sel.setLocked(true);
 */
export default class GroupSelector extends Phaser.GameObjects.Container {
  constructor(scene, x, y, onSelect) {
    super(scene, x, y);
    this.onSelect = onSelect;
    this.selected = null;
    this.locked = false;

    const totalW = GROUP_SIZES.length * BTN_W + (GROUP_SIZES.length - 1) * GAP;
    this.items = GROUP_SIZES.map((k, i) => {
      const bx = -totalW / 2 + BTN_W / 2 + i * (BTN_W + GAP);
      const bg = scene.add.graphics();
      const label = scene.add
        .text(bx, 0, '', { fontFamily: FONT_FAMILY, fontSize: '22px', fontStyle: 'bold' })
        .setOrigin(0.5);
      const caption = scene.add
        .text(bx, BTN_H / 2 + 4, TEXT.stage3.groupCaption(k, groupCount(k)), {
          fontFamily: FONT_FAMILY,
          fontSize: '13px',
          color: COLORS.textMuted,
          align: 'center',
        })
        .setOrigin(0.5, 0);
      const hit = scene.add.rectangle(bx, 0, BTN_W, BTN_H, 0x000000, 0).setInteractive({ cursor: 'pointer' });
      hit.on('pointerup', () => !this.locked && this.select(k));
      hit.on('pointerover', () => !this.locked && this.draw(item, true));
      hit.on('pointerout', () => this.draw(item, false));
      const item = { k, bx, bg, label, caption, hit };
      this.add([bg, label, caption, hit]);
      return item;
    });

    this.items.forEach((it) => this.draw(it, false));
    this.setDepth(6);
    scene.add.existing(this);
  }

  draw(item, hover) {
    const on = item.k === this.selected;
    const { bg, bx, label, caption, k } = item;
    bg.clear();
    bg.fillStyle(on ? COLORS.accent : hover ? COLORS.panelBorder : COLORS.panel, 1);
    bg.fillRoundedRect(bx - BTN_W / 2, -BTN_H / 2, BTN_W, BTN_H, 12);
    bg.lineStyle(2, on ? 0xffffff : COLORS.panelBorder, 1);
    bg.strokeRoundedRect(bx - BTN_W / 2, -BTN_H / 2, BTN_W, BTN_H, 12);
    label.setText(on ? `✓ ${k}` : String(k)).setColor(on ? '#05060f' : COLORS.text);
    caption.setColor(on ? COLORS.text : COLORS.textMuted).setFontStyle(on ? 'bold' : 'normal');
  }

  select(k, notify = true) {
    if (k === this.selected) return;
    this.selected = k;
    this.items.forEach((it) => this.draw(it, false));
    if (notify) this.onSelect?.(k);
  }

  setLocked(locked) {
    this.locked = locked;
    this.items.forEach((it) => (it.hit.input.cursor = locked ? 'default' : 'pointer'));
  }
}
