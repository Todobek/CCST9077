import Phaser from 'phaser';
import { COLORS, FONT_FAMILY } from '../../config.js';
import { createCardBadge, WIN_TEXT, LOSE_TEXT } from './Tokens.js';
import { allStrategies, allCards, COMBOS, formatPct, needsOpposite } from './simulation.js';
import { TEXT } from './text.js';

const CELL_W = 104;
const CELL_H = 64;
const GAP = 7;
const GRID_X = 300; // left edge of the grid
const GRID_Y = 196; // top edge of the grid
const DETAIL = { x: 800, y: 150, w: 400, h: 330 };

/**
 * Round 2: all 16 deterministic strategies in a 4 × 4 grid with their exact win %.
 * Rows = Alice's card, columns = Bob's card. Click a cell for the details.
 */
export default class StrategyWall extends Phaser.GameObjects.Container {
  constructor(scene) {
    super(scene, 0, 0);
    const T = TEXT.round2;
    const label = (x, y, str, style = {}) =>
      scene.add.text(x, y, str, { fontFamily: FONT_FAMILY, fontSize: '16px', color: COLORS.textMuted, ...style });

    const cellX = (c) => GRID_X + c * (CELL_W + GAP) + CELL_W / 2;
    const cellY = (r) => GRID_Y + r * (CELL_H + GAP) + CELL_H / 2;

    // Headers
    const gridMidX = GRID_X + (4 * (CELL_W + GAP) - GAP) / 2;
    this.add(label(gridMidX, 128, `${T.colHeader} →`, { fontStyle: 'bold' }).setOrigin(0.5));
    this.add(label(235, 160, `${T.rowHeader} ↓`, { fontStyle: 'bold' }).setOrigin(0.5));
    allCards().forEach((card, i) => {
      this.add(createCardBadge(scene, cellX(i) + 4, 165, card));
      this.add(createCardBadge(scene, 240, cellY(i), card));
    });

    // Cells
    this.selection = scene.add.graphics();
    this.cells = allStrategies().map((s) => {
      const x = cellX(s.col);
      const y = cellY(s.row);
      const good = s.wins === 3;
      const bg = scene.add
        .rectangle(x, y, CELL_W, CELL_H, good ? 0x1f5e45 : 0x3a2440)
        .setStrokeStyle(2, good ? 0x5be3a0 : 0x8a5a8f, 0.8)
        .setInteractive({ cursor: 'pointer' });
      const pct = label(x, y - 9, formatPct(s.p), { fontSize: '22px', fontStyle: 'bold', color: COLORS.text }).setOrigin(0.5);
      const frac = label(x, y + 17, `${s.wins} / 4`, { fontSize: '13px' }).setOrigin(0.5);
      bg.on('pointerover', () => bg.setAlpha(0.8));
      bg.on('pointerout', () => bg.setAlpha(1));
      bg.on('pointerup', () => this.select(s, x, y));
      this.add([bg, pct, frac]);
      return { s, bg };
    });
    this.add(this.selection);

    // Detail panel
    const { x, y, w, h } = DETAIL;
    const panel = scene.add.graphics();
    panel.fillStyle(COLORS.panel, 0.95).fillRoundedRect(x, y, w, h, 16);
    panel.lineStyle(2, COLORS.panelBorder, 1).strokeRoundedRect(x, y, w, h, 16);
    this.add(panel);
    this.add(label(x + w / 2, y + 22, T.detailTitle, { fontSize: '18px', fontStyle: 'bold', color: COLORS.text }).setOrigin(0.5));
    this.prompt = label(x + w / 2, y + h / 2, T.detailPrompt, { fontSize: '18px', align: 'center' }).setOrigin(0.5);
    this.detail = scene.add.container(0, 0).setVisible(false);
    this.add([this.prompt, this.detail]);

    scene.add.existing(this);
  }

  select(s, cx, cy) {
    const T = TEXT.round2;
    const scene = this.scene;
    const { x, y, w } = DETAIL;

    this.selection.clear();
    this.selection.lineStyle(4, 0xffffff, 1).strokeRect(cx - CELL_W / 2 - 3, cy - CELL_H / 2 - 3, CELL_W + 6, CELL_H + 6);

    this.prompt.setVisible(false);
    this.detail.removeAll(true);
    const txt = (tx, ty, str, style = {}) =>
      scene.add.text(tx, ty, str, { fontFamily: FONT_FAMILY, fontSize: '17px', color: COLORS.text, ...style });

    this.detail.add([
      txt(x + 30, y + 58, TEXT.names.alice, { fontStyle: 'bold' }),
      createCardBadge(scene, x + 150, y + 69, s.alice),
      txt(x + 200, y + 58, T.cardLong(s.alice), { fontSize: '14px', color: COLORS.textMuted }),
      txt(x + 30, y + 96, TEXT.names.bob, { fontStyle: 'bold' }),
      createCardBadge(scene, x + 150, y + 107, s.bob),
      txt(x + 200, y + 96, T.cardLong(s.bob), { fontSize: '14px', color: COLORS.textMuted }),
    ]);

    COMBOS.forEach(([qa, qb], i) => {
      const win = s.perCombo[i];
      const a = s.alice[qa];
      const b = s.bob[qb];
      this.detail.add(
        txt(x + 30, y + 145 + i * 34, T.comboLine(qa, qb, win, a, b, needsOpposite(qa, qb)), {
          fontSize: '16px',
          color: win ? WIN_TEXT : LOSE_TEXT,
        })
      );
    });
    this.detail.add(
      txt(x + w / 2, y + 300, T.detailScore(s.wins, formatPct(s.p)), { fontSize: '18px', fontStyle: 'bold' }).setOrigin(0.5)
    );
    this.detail.setVisible(true);
  }
}
