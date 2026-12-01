// Chapter 4 – generated with AI assistance from chapter4-clock-swarm-spec.md
import Phaser from 'phaser';
import { COLORS, FONT_FAMILY } from '../../config.js';
import Clock, { CLOCK_SIZE } from './Clock.js';
import { createTag } from './Tag.js';
import { TOTAL_CLOCKS, groupCount } from './simulation.js';
import { TEXT } from './text.js';

// Screen areas (game is 1280 × 720). The board fills the left side.
export const BOARD = {
  cx: 440,
  supplyLabelY: 112,
  supplyY: [150, 198],
  supplyStep: 72,
  tray: { x: 60, y: 232, w: 760, h: 250 },
  contentY: 350, // centre of the clocks inside the tray
  noteY: 456,
};

const INDEPENDENT_COLOR = COLORS.primary;
const ENTANGLED_COLOR = COLORS.accent;
const RED = 0xff4d4d;

// Stage 3 cluster layouts: clocks per row inside a group, and groups per row.
const CLUSTER_COLS = { 1: 1, 2: 2, 4: 2, 5: 3, 10: 5, 20: 10 };
const GROUPS_PER_ROW = { 1: 10, 2: 5, 4: 5, 5: 4, 10: 2, 20: 1 };
const CLUSTER_STEP = 54; // distance between clocks in a group (a little more than a clock, so links show)
const CLUSTER_GAP = 56; // space between groups
const GRID_STEP = 56; // Stages 1–2: 10 slots per row

/**
 * The clock supply (top) and the clock tray (below it).
 *
 *   const board = new ClockBoard(scene, () => scene.onTrayChange());
 *   board.add(); board.remove(); board.setCount(20);
 *   board.setMode({ entangled: true, groupSize: null });  // Stages 1–2: one grid
 *   board.setMode({ entangled: true, groupSize: 5 });     // Stage 3: 4 groups of 5
 *   board.setFlicker(true);                                // Stage 3 noise on the links
 *   board.update(time) every frame (redraws the link lines).
 *
 * Not a Container: depths keep the layers in order
 * (panel 0, storm tint 1, links 2, clocks 3, storm static 4, note 5).
 */
export default class ClockBoard {
  constructor(scene, onChange) {
    this.scene = scene;
    this.onChange = onChange;
    this.tray = []; // clocks in the tray, in slot order
    this.locked = false;
    this.entangled = false;
    this.groupSize = null;
    this.flicker = false;
    this.redUntil = []; // per group: time until which its links flash red
    this.noteItems = [];

    const label = (x, y, str, style = {}) =>
      scene.add.text(x, y, str, { fontFamily: FONT_FAMILY, fontSize: '15px', color: COLORS.textMuted, fontStyle: 'bold', ...style });

    // Supply: 2 rows × 10 slots, with a faint outline where each clock lives.
    label(BOARD.tray.x + 10, BOARD.supplyLabelY, TEXT.supplyLabel).setOrigin(0, 0.5);
    const slots = scene.add.graphics();
    slots.lineStyle(2, COLORS.panelBorder, 0.9);
    this.clocks = [];
    for (let i = 0; i < TOTAL_CLOCKS; i++) {
      const x = BOARD.cx + ((i % 10) - 4.5) * BOARD.supplyStep;
      const y = BOARD.supplyY[Math.floor(i / 10)];
      slots.strokeCircle(x, y, CLOCK_SIZE / 2 + 3);
      this.clocks.push(new Clock(scene, x, y, i, (c) => this.onClockClick(c)));
    }

    // Tray panel
    const { x, y, w, h } = BOARD.tray;
    const g = scene.add.graphics();
    g.fillStyle(COLORS.panel, 0.92).fillRoundedRect(x, y, w, h, 16);
    g.lineStyle(2, COLORS.panelBorder, 1).strokeRoundedRect(x, y, w, h, 16);
    label(x + 16, y + 18, TEXT.trayLabel).setOrigin(0, 0.5);
    this.countText = label(x + w - 16, y + 18, '', { fontStyle: 'normal' }).setOrigin(1, 0.5);

    this.links = scene.add.graphics().setDepth(2);
    this.relayout();
  }

  get count() {
    return this.tray.length;
  }

  // ── Adding and removing ──────────────────────────────────────

  onClockClick(clock) {
    if (this.locked) return;
    if (clock.inTray) this.remove(clock);
    else this.add(clock);
  }

  /** Move a clock (default: the first one still in the supply) into the tray. */
  add(clock = this.clocks.find((c) => !c.inTray)) {
    if (this.locked || !clock || clock.inTray) return false;
    this.tray.push(clock);
    clock.inTray = true;
    this.relayout();
    this.onChange?.();
    return true;
  }

  /** Move a clock (default: the last one added) back to the supply. */
  remove(clock = this.tray[this.tray.length - 1]) {
    if (this.locked || !clock || !clock.inTray) return false;
    this.tray.splice(this.tray.indexOf(clock), 1);
    clock.setSupplyLook().goHome();
    this.relayout();
    this.onChange?.();
    return true;
  }

  /** Fill or empty the tray to exactly n clocks (used between stages; no onChange). */
  setCount(n) {
    this.tray.slice(n).forEach((c) => c.setSupplyLook().goHome());
    this.tray = this.tray.slice(0, n);
    for (const c of this.clocks) {
      if (this.tray.length >= n) break;
      if (!c.inTray) {
        c.inTray = true;
        this.tray.push(c);
      }
    }
    this.relayout();
  }

  setLocked(locked) {
    this.locked = locked;
    this.clocks.forEach((c) => (c.input.cursor = locked ? 'default' : 'pointer'));
  }

  setMode({ entangled = this.entangled, groupSize = this.groupSize } = {}) {
    this.entangled = entangled;
    this.groupSize = groupSize;
    this.relayout();
  }

  setFlicker(on) {
    this.flicker = on;
  }

  // ── Layout ───────────────────────────────────────────────────

  /**
   * The groups of tray slots and where each slot sits.
   * Stages 1–2: one group (all tray clocks) on a 10-wide grid.
   * Stage 3:    20/k groups of k, each a small grid, spaced apart.
   */
  computeLayout() {
    const cx = BOARD.cx;
    const cy = BOARD.contentY;

    if (this.groupSize === null) {
      const positions = Array.from({ length: TOTAL_CLOCKS }, (_, i) => ({
        x: cx + ((i % 10) - 4.5) * GRID_STEP,
        y: cy + (Math.floor(i / 10) - 0.5) * GRID_STEP,
      }));
      return { positions, groups: [{ members: range(this.count), cols: 10 }] };
    }

    const k = this.groupSize;
    const cols = CLUSTER_COLS[k];
    const rowsIn = Math.ceil(k / cols);
    const nGroups = groupCount(k);
    const perRow = GROUPS_PER_ROW[k];
    const groupRows = Math.ceil(nGroups / perRow);
    const gw = (cols - 1) * CLUSTER_STEP;
    const gh = (rowsIn - 1) * CLUSTER_STEP;
    const totalW = perRow * gw + (perRow - 1) * CLUSTER_GAP;
    const totalH = groupRows * gh + (groupRows - 1) * CLUSTER_GAP;

    const positions = [];
    const groups = [];
    for (let gi = 0; gi < nGroups; gi++) {
      const ox = cx - totalW / 2 + (gi % perRow) * (gw + CLUSTER_GAP);
      const oy = cy - totalH / 2 + Math.floor(gi / perRow) * (gh + CLUSTER_GAP);
      const members = [];
      for (let m = 0; m < k; m++) {
        members.push(positions.length);
        positions.push({ x: ox + (m % cols) * CLUSTER_STEP, y: oy + Math.floor(m / cols) * CLUSTER_STEP });
      }
      groups.push({ members, cols });
    }
    return { positions, groups };
  }

  groupColor(gi, nGroups) {
    if (this.groupSize === null) return this.entangled ? ENTANGLED_COLOR : INDEPENDENT_COLOR;
    // Start at cyan (not red) so a red link flash always means "noise".
    return Phaser.Display.Color.HSVToRGB((0.5 + (gi / nGroups) * 0.9) % 1, 0.55, 1).color;
  }

  relayout() {
    const { positions, groups } = this.computeLayout();
    this.layout = { positions, groups };
    groups.forEach((grp, gi) => {
      const color = this.groupColor(gi, groups.length);
      grp.color = color;
      grp.members.forEach((slot) => {
        const clock = this.tray[slot];
        if (!clock) return;
        clock.setTrayLook(color).moveTo(positions[slot].x, positions[slot].y);
      });
    });
    this.redUntil = groups.map(() => 0);
    this.countText.setText(TEXT.trayCount(this.count, TOTAL_CLOCKS));
  }

  // ── Link lines (redrawn every frame so they follow moving clocks) ──

  update(time) {
    const g = this.links;
    g.clear();
    if (!this.entangled || !this.layout) return;
    const k = this.groupSize ?? this.count;

    this.layout.groups.forEach((grp, gi) => {
      const pairs = neighbourPairs(grp.members, grp.cols).filter(([a, b]) => this.tray[a] && this.tray[b]);
      if (!pairs.length) return;

      let color = grp.color;
      let alpha = 0.85;
      if (this.flicker) {
        // Cosmetic only: bigger groups flicker faster and flash red more often.
        alpha = 0.35 + 0.5 * Math.abs(Math.sin(time * 0.0009 * k + gi * 1.7));
        if (time < this.redUntil[gi]) color = RED;
        else if (k > 1 && Math.random() < 0.0015 * k) this.redUntil[gi] = time + 140;
      }
      g.lineStyle(7, color, alpha * 0.25); // soft glow
      pairs.forEach(([a, b]) => g.lineBetween(this.tray[a].x, this.tray[a].y, this.tray[b].x, this.tray[b].y));
      g.lineStyle(2.5, color, alpha);
      pairs.forEach(([a, b]) => g.lineBetween(this.tray[a].x, this.tray[a].y, this.tray[b].x, this.tray[b].y));
    });
  }

  // ── Small labelled note at the bottom of the tray ────────────

  /** items: [{ tag: 'sim', text: '...' }, ...] laid out left to right. Pass [] to clear. */
  setNote(items) {
    this.noteItems.forEach((o) => o.destroy());
    this.noteItems = [];
    const right = BOARD.tray.x + BOARD.tray.w - 18;
    let x = BOARD.tray.x + 18;
    items.forEach(({ tag, text }) => {
      const t = createTag(this.scene, x, BOARD.noteY, tag).setDepth(5);
      x += t.width + 8;
      const s = this.scene.add
        .text(x, BOARD.noteY, text, {
          fontFamily: FONT_FAMILY,
          fontSize: '14px',
          color: COLORS.text,
          wordWrap: { width: right - x },
        })
        .setOrigin(0, 0.5)
        .setDepth(5);
      x += s.width + 20;
      this.noteItems.push(t, s);
    });
  }
}

const range = (n) => Array.from({ length: n }, (_, i) => i);

/** Pairs of slots next to each other (right and below) inside one grid-shaped group. */
function neighbourPairs(members, cols) {
  const pairs = [];
  members.forEach((slot, m) => {
    if ((m + 1) % cols !== 0 && m + 1 < members.length) pairs.push([slot, members[m + 1]]);
    if (m + cols < members.length) pairs.push([slot, members[m + cols]]);
  });
  return pairs;
}
