import Phaser from 'phaser';
import { COLORS, FONT_FAMILY } from '../../config.js';
import { drawAnswerIcon, WIN_COLOR, LOSE_COLOR, WIN_TEXT, LOSE_TEXT } from './Tokens.js';
import { LOOP_DOTS, LOOP_LINKS, loopLinks, loopScore, flip } from './simulation.js';
import { TEXT } from './text.js';

const DX = 175;
const DY = 118;
const R = 44;

/**
 * Round 2: the Impossible Loop. Four dots (Alice-B, Bob-B, Alice-Y, Bob-Y, clockwise
 * from top-left), linked by the rule of their question combination.
 * Clicking a dot switches LIGHT ↔ DARK. onClick(clicks, score) is called after each click.
 */
export default class LoopPuzzle extends Phaser.GameObjects.Container {
  constructor(scene, cx, cy, onClick) {
    super(scene, 0, 0);
    this.onClickCb = onClick;
    this.clicks = 0;
    this.values = LOOP_DOTS.map(() => 'LIGHT');

    const pos = [
      { x: cx - DX, y: cy - DY },
      { x: cx + DX, y: cy - DY },
      { x: cx + DX, y: cy + DY },
      { x: cx - DX, y: cy + DY },
    ];
    this.pos = pos;

    this.lineG = scene.add.graphics();
    this.add(this.lineG);

    // Link labels at the midpoints
    this.linkLabels = LOOP_LINKS.map((l) => {
      const a = pos[l.from];
      const b = pos[l.to];
      const t = scene.add
        .text((a.x + b.x) / 2, (a.y + b.y) / 2, '', {
          fontFamily: FONT_FAMILY,
          fontSize: '17px',
          fontStyle: 'bold',
          color: '#ffffff',
          backgroundColor: '#141833',
          padding: { x: 10, y: 5 },
        })
        .setOrigin(0.5);
      this.add(t);
      return t;
    });

    // Dots
    this.dots = LOOP_DOTS.map((d, i) => {
      const { x, y } = pos[i];
      const circle = scene.add.circle(x, y, R, 0x1a1d33).setStrokeStyle(3, 0x8f9bd6).setInteractive({ cursor: 'pointer' });
      const icon = scene.add.graphics();
      const word = scene.add
        .text(x, y + 22, '', { fontFamily: FONT_FAMILY, fontSize: '13px', fontStyle: 'bold' })
        .setOrigin(0.5);
      const top = i < 2;
      const name = scene.add
        .text(x, top ? y - R - 16 : y + R + 16, TEXT.loop.dotLabel[d.id], {
          fontFamily: FONT_FAMILY,
          fontSize: '17px',
          fontStyle: 'bold',
          color: COLORS.text,
        })
        .setOrigin(0.5);
      circle.on('pointerover', () => circle.setStrokeStyle(5, 0x4de1ff));
      circle.on('pointerout', () => circle.setStrokeStyle(3, 0x8f9bd6));
      circle.on('pointerup', () => this.clickDot(i));
      this.add([circle, icon, word, name]);
      return { circle, icon, word };
    });

    this.counter = scene.add
      .text(cx, cy + DY + R + 58, '', { fontFamily: FONT_FAMILY, fontSize: '24px', fontStyle: 'bold', color: COLORS.text })
      .setOrigin(0.5);
    this.add(this.counter);

    scene.add.existing(this);
    this.redraw();
  }

  clickDot(i) {
    this.values[i] = flip(this.values[i]);
    this.clicks++;
    this.redraw();
    const d = this.dots[i];
    this.scene.tweens.add({ targets: d.circle, scale: { from: 1.2, to: 1 }, duration: 200, ease: 'Back.easeOut' });
    this.onClickCb?.(this.clicks, loopScore(this.values));
  }

  redraw() {
    const ok = loopLinks(this.values);

    this.lineG.clear();
    LOOP_LINKS.forEach((l, i) => {
      const a = this.pos[l.from];
      const b = this.pos[l.to];
      this.lineG.lineStyle(7, ok[i] ? WIN_COLOR : LOSE_COLOR, 1).lineBetween(a.x, a.y, b.x, b.y);
      const rule = l.opposite ? TEXT.loop.opposite : TEXT.loop.same;
      this.linkLabels[i]
        .setText(`${rule}  ${ok[i] ? '✓' : '✗'}`)
        .setColor(ok[i] ? WIN_TEXT : LOSE_TEXT)
        .setBackgroundColor(ok[i] ? '#123a2a' : '#3e1717');
    });

    this.dots.forEach((d, i) => {
      const v = this.values[i];
      const { x, y } = this.pos[i];
      d.circle.setFillStyle(v === 'LIGHT' ? 0xfff3c4 : 0x1a1d33);
      d.icon.clear();
      drawAnswerIcon(d.icon, x, y - 8, v, 11);
      d.word.setText(TEXT.answers[v]).setColor(v === 'LIGHT' ? '#5a3d00' : '#e8ecff');
    });

    this.counter.setText(TEXT.loop.counter(loopScore(this.values)));
  }
}
