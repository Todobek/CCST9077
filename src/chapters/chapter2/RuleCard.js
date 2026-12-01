import Phaser from 'phaser';
import { COLORS, FONT_FAMILY } from '../../config.js';
import { QuestionCard, AnswerToken } from './Tokens.js';
import Dial from './Dial.js';
import { flip } from './simulation.js';
import { TEXT } from './text.js';

export const CARD_W = 290;
export const CARD_H = 190;
export const ROW_Y = { BLUE: -25, YELLOW: 55 }; // row centres, relative to the card centre

/**
 * Alice's or Bob's rule card: one row per question (BLUE / YELLOW).
 *   mode 'toggle' (Round 1): each row is a LIGHT/DARK answer you click to switch.
 *   mode 'dial'   (Round 3): each row is a polarizer dial with − / +.
 *
 *   new RuleCard(scene, x, y, { name: 'Alice', mode: 'toggle', values: { BLUE: 'LIGHT', YELLOW: 'LIGHT' }, onChange })
 */
export default class RuleCard extends Phaser.GameObjects.Container {
  constructor(scene, x, y, { name, mode, values, onChange }) {
    super(scene, x, y);
    this.mode = mode;
    this.onChange = onChange;

    const bg = scene.add.graphics();
    bg.fillStyle(COLORS.panel, 0.95).fillRoundedRect(-CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H, 16);
    bg.lineStyle(2, COLORS.panelBorder, 1).strokeRoundedRect(-CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H, 16);
    const title = scene.add
      .text(0, -CARD_H / 2 + 18, TEXT.cardTitle(name), { fontFamily: FONT_FAMILY, fontSize: '17px', fontStyle: 'bold', color: COLORS.text })
      .setOrigin(0.5);
    this.add([bg, title]);

    this.rows = {};
    for (const q of ['BLUE', 'YELLOW']) {
      const y = ROW_Y[q];
      const highlight = scene.add
        .rectangle(0, y, CARD_W - 16, 70, 0x4de1ff, 0.14)
        .setStrokeStyle(2, 0x4de1ff, 0.9)
        .setVisible(false);
      const qx = mode === 'toggle' ? -100 : -118;
      const qcard = new QuestionCard(scene, qx, y, q, { w: 34, h: 44, word: false });
      this.add([highlight, qcard]);

      let control;
      if (mode === 'toggle') {
        const arrow = scene.add
          .text(-66, y, '→', { fontFamily: FONT_FAMILY, fontSize: '22px', color: COLORS.textMuted })
          .setOrigin(0.5);
        control = new AnswerToken(scene, 30, y, values[q], {
          w: 140,
          h: 40,
          onClick: () => {
            control.setAnswer(flip(control.answer));
            this.onChange?.(this.getValues());
          },
        });
        this.add([arrow, control]);
      } else {
        control = new Dial(scene, -22, y, { angle: values[q], onChange: () => this.onChange?.(this.getValues()) });
        this.add(control);
      }
      this.rows[q] = { highlight, control };
    }
    scene.add.existing(this);
  }

  /** Toggle mode → { BLUE: 'LIGHT', YELLOW: 'DARK' }; dial mode → { BLUE: 0, YELLOW: 45 } (degrees). */
  getValues() {
    const v = (q) => (this.mode === 'toggle' ? this.rows[q].control.answer : this.rows[q].control.value);
    return { BLUE: v('BLUE'), YELLOW: v('YELLOW') };
  }

  setEnabled(enabled) {
    Object.values(this.rows).forEach((r) => r.control.setEnabled(enabled));
    return this;
  }

  /** Highlight the row for this question (null = none). */
  highlight(q) {
    for (const [key, r] of Object.entries(this.rows)) {
      r.highlight.setVisible(key === q);
      if (this.mode === 'dial') r.control.setGlow(key === q);
    }
    return this;
  }

  /** World position of a row's dial or token (for local animations). */
  rowPosition(q) {
    const c = this.rows[q].control;
    return { x: this.x + c.x, y: this.y + c.y };
  }
}
