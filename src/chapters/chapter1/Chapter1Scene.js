import BaseChapterScene from '../BaseChapterScene.js';
import { COLORS, FONT_FAMILY } from '../../config.js';
import { createButton } from '../../ui/Button.js';
import { showInfoCard } from '../../ui/InfoCard.js';
import { wait } from '../../ui/anim.js';
import { TRIM, trimArt, fitArt } from '../../ui/art.js';
import TwinBox from './TwinBox.js';
import BitToggle from './BitToggle.js';
import { measurePair } from './simulation.js';
import { TEXT } from './text.js';

// ─────────────────────────────────────────────────────────────
//  CHAPTER 1 · Entangled Twin Boxes   (design doc: Chapter1.md)
//
//  Files in this folder:
//   • Chapter1Scene.js – game flow (this file)
//   • text.js          – all text the player reads
//   • simulation.js    – the physics rules (random sides, matching)
//   • TwinBox.js       – a single box (open / shake / hide animations)
//   • BitToggle.js     – the 0/1 buttons used in Round 2
//  Art: public/assets/chapter1/  (filler SVGs, swap for final art)
//
//  Flow: intro card → concept card → Round 1 → Round 2 intro card →
//        Round 2 (repeatable) → results card
// ─────────────────────────────────────────────────────────────

const PAIRS = 6;

// Screen positions (game is 1280 × 720)
const L = {
  pairX: (i) => 270 + i * 165,
  avatarX: 90,
  aliceY: 200,
  bobY: 470,
  dividerY: 335,
  aliceToggleY: 118,
  bobToggleY: 560,
  infoY: 618,
  buttonY: 680,
};

export default class Chapter1Scene extends BaseChapterScene {
  constructor() {
    super('Chapter1');
  }

  preload() {
    const dir = 'assets/chapter1/';
    this.load.image('c1-box-closed', dir + 'box_closed.png');
    this.load.image('c1-box-open', dir + 'box_open.png');
    this.load.image('c1-ball', dir + 'ball.png');
    this.load.image('c1-alice', dir + 'alice.png');
    this.load.image('c1-bob', dir + 'bob.png');
  }

  create() {
    super.create();
    trimArt(this, ['c1-box-closed', 'c1-box-open', 'c1-ball', 'c1-alice', 'c1-bob']);

    // Reset state every time the chapter starts (scene objects are reused on replay).
    this.stats = {
      normal: { matched: 0, total: 0 },
      shaken: { matched: 0, total: 0 },
      guesses: { correct: 0, total: 0 },
    };
    this.actionButtons = [];
    this.aliceToggles = null;
    this.bobToggles = null;

    this.buildBoard();

    this.roundTitle = this.add
      .text(640, 45, '', { fontFamily: FONT_FAMILY, fontSize: '26px', fontStyle: 'bold', color: COLORS.text })
      .setOrigin(0.5);

    this.infoText = this.add
      .text(640, L.infoY, '', {
        fontFamily: FONT_FAMILY,
        fontSize: '20px',
        color: COLORS.text,
        align: 'center',
        wordWrap: { width: 1100 },
        lineSpacing: 4,
      })
      .setOrigin(0.5);

    this.showIntro();
  }

  // ── Board ────────────────────────────────────────────────────

  buildBoard() {
    // Dashed line separating Alice and Bob
    const divider = this.add.graphics();
    divider.lineStyle(2, COLORS.panelBorder, 1);
    for (let x = 20; x < 1260; x += 24) divider.lineBetween(x, L.dividerY, x + 12, L.dividerY);
    this.add
      .text(L.avatarX, L.dividerY, 'light-minutes\napart', {
        fontFamily: FONT_FAMILY,
        fontSize: '15px',
        color: COLORS.textMuted,
        align: 'center',
        backgroundColor: '#05060f',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5);

    this.addPerson('c1-alice', 'Alice', L.aliceY);
    this.addPerson('c1-bob', 'Bob', L.bobY);

    this.links = [];
    this.badges = [];
    this.aliceBoxes = [];
    this.bobBoxes = [];

    for (let i = 0; i < PAIRS; i++) {
      const x = L.pairX(i);
      this.links.push(this.createLink(x));
      this.badges.push(this.createBadge(x, i));
      this.aliceBoxes.push(new TwinBox(this, x, L.aliceY));
      this.bobBoxes.push(new TwinBox(this, x, L.bobY));
    }
  }

  addPerson(texture, name, y) {
    fitArt(this.add.image(L.avatarX, y - 12, texture, TRIM), 80, 80);
    this.add
      .text(L.avatarX, y + 36, name, { fontFamily: FONT_FAMILY, fontSize: '22px', fontStyle: 'bold', color: COLORS.text })
      .setOrigin(0.5, 0);
  }

  /** Wavy glowing line showing that two boxes are entangled. */
  createLink(x) {
    const g = this.add.graphics().setDepth(-1);
    const y0 = L.aliceY + 50;
    const y1 = L.bobY - 50;
    g.lineStyle(3, COLORS.accent, 1);
    g.beginPath();
    g.moveTo(x, y0);
    for (let y = y0; y <= y1; y += 3) g.lineTo(x + Math.sin((y - y0) / 9) * 6, y);
    g.strokePath();

    const link = { g, pulse: null };
    this.restoreLink(link);
    return link;
  }

  restoreLink(link) {
    link.pulse?.remove();
    link.g.setAlpha(0.7);
    link.pulse = this.tweens.add({ targets: link.g, alpha: 0.25, duration: 900, yoyo: true, repeat: -1 });
  }

  /** Opening either box uses up the entanglement: fade the link out. */
  breakLink(i) {
    const link = this.links[i];
    link.pulse?.remove();
    link.pulse = null;
    this.tweens.add({ targets: link.g, alpha: 0.08, duration: 300 });
  }

  createBadge(x, i) {
    const badge = this.add.container(x, L.dividerY);
    badge.circle = this.add.circle(0, 0, 18, COLORS.panel).setStrokeStyle(2, COLORS.panelBorder);
    badge.label = this.add
      .text(0, 0, String(i + 1), { fontFamily: FONT_FAMILY, fontSize: '16px', fontStyle: 'bold', color: COLORS.textMuted })
      .setOrigin(0.5);
    badge.add([badge.circle, badge.label]);
    return badge;
  }

  /** state: null (pair number) | 'match' | 'differ' */
  setBadge(i, state) {
    const b = this.badges[i];
    if (state === 'match') {
      b.circle.setFillStyle(0x1f6f4a).setStrokeStyle(2, 0x5be3a0);
      b.label.setText('✓').setColor('#ffffff').setFontSize(20);
    } else if (state === 'differ') {
      b.circle.setFillStyle(0x7a2f2f).setStrokeStyle(2, 0xff6b6b);
      b.label.setText('✗').setColor('#ffffff').setFontSize(20);
    } else {
      b.circle.setFillStyle(COLORS.panel).setStrokeStyle(2, COLORS.panelBorder);
      b.label.setText(String(i + 1)).setColor(COLORS.textMuted).setFontSize(16);
      return;
    }
    this.tweens.add({ targets: b, scale: { from: 1.5, to: 1 }, duration: 250, ease: 'Back.easeOut' });
  }

  resetBoard() {
    for (let i = 0; i < PAIRS; i++) {
      this.aliceBoxes[i].reset();
      this.bobBoxes[i].reset();
      this.restoreLink(this.links[i]);
      this.setBadge(i, null);
    }
  }

  // ── Bottom bar helpers ───────────────────────────────────────

  setTitle(text) {
    this.roundTitle.setText(text);
  }

  setInfo(text) {
    this.infoText.setText(text);
  }

  /** Replace the buttons at the bottom. Each click clears the buttons first (no double clicks). */
  setButtons(buttons = []) {
    this.actionButtons.forEach((b) => {
      this.tweens.killTweensOf(b);
      b.destroy();
    });
    const w = 240;
    const gap = 30;
    const totalW = buttons.length * w + (buttons.length - 1) * gap;
    this.actionButtons = buttons.map((b, i) =>
      createButton(
        this,
        640 - totalW / 2 + w / 2 + i * (w + gap),
        L.buttonY,
        b.label,
        () => {
          this.setButtons([]);
          b.onClick();
        },
        { width: w, height: 50, fontSize: 22 }
      )
    );
  }

  makeToggles(y, values, labelFor, sideLabel) {
    const label = this.add
      .text(L.avatarX, y, sideLabel, { fontFamily: FONT_FAMILY, fontSize: '15px', color: COLORS.textMuted, align: 'center' })
      .setOrigin(0.5);
    const toggles = values.map((v, i) => new BitToggle(this, L.pairX(i), y, { value: v, labelFor }));
    toggles.label = label;
    return toggles;
  }

  setTogglesVisible(toggles, visible) {
    if (!toggles) return;
    toggles.forEach((t) => t.setVisible(visible));
    toggles.label.setVisible(visible);
  }

  // ── Intro ────────────────────────────────────────────────────

  showIntro() {
    showInfoCard(this, {
      title: TEXT.intro.title,
      body: TEXT.intro.body,
      buttons: [
        {
          label: TEXT.intro.button,
          onClick: () =>
            showInfoCard(this, {
              title: TEXT.concept.title,
              body: TEXT.concept.body,
              buttons: [{ label: TEXT.concept.button, onClick: () => this.startRound1() }],
            }),
        },
      ],
    });
  }

  // ── Round 1: open pairs in any order, they always match ──────

  startRound1() {
    this.setTitle(TEXT.round1.title);
    this.setInfo(TEXT.round1.instructions);

    // One entry per pair. The result is decided when the first box of the pair is opened.
    this.r1 = Array.from({ length: PAIRS }, () => ({ result: null, first: null, shown: 0 }));

    for (let i = 0; i < PAIRS; i++) {
      this.aliceBoxes[i].setClickable(true, () => this.openRound1Box('alice', i));
      this.bobBoxes[i].setClickable(true, () => this.openRound1Box('bob', i));
    }
  }

  async openRound1Box(owner, i) {
    const pair = this.r1[i];
    const box = owner === 'alice' ? this.aliceBoxes[i] : this.bobBoxes[i];
    box.setClickable(false);

    if (!pair.result) {
      pair.result = measurePair(false); // both open normally
      pair.first = owner;
      this.breakLink(i);
    }

    await box.open(pair.result[owner]);
    pair.shown++;

    if (pair.shown === 2) {
      this.setBadge(i, pair.result.match ? 'match' : 'differ');
      this.stats.normal.total++;
      if (pair.result.match) this.stats.normal.matched++;

      if (this.r1.every((p) => p.shown === 2)) this.finishRound1();
    }
  }

  finishRound1() {
    const aliceFirst = this.r1.filter((p) => p.first === 'alice').length;
    this.setInfo(TEXT.round1.done(aliceFirst, PAIRS - aliceFirst));
    this.setButtons([
      {
        label: TEXT.round1.button,
        onClick: () =>
          showInfoCard(this, {
            title: TEXT.round2Intro.title,
            body: TEXT.round2Intro.body,
            buttons: [{ label: TEXT.round2Intro.button, onClick: () => this.startRound2() }],
          }),
      },
    ]);
  }

  // ── Round 2: Alice encodes a message, Bob tries to read it ───

  startRound2() {
    const T = TEXT.round2;
    this.setTitle(T.title);
    this.resetBoard();

    if (!this.aliceToggles) {
      const code = T.defaultCode.split('').map(Number);
      this.aliceToggles = this.makeToggles(L.aliceToggleY, code, (v) => (v ? '1 · shake' : '0 · open'), T.aliceLabel);
    }
    this.aliceToggles.forEach((t) => t.setEnabled(true));
    this.setTogglesVisible(this.aliceToggles, true);
    this.setTogglesVisible(this.bobToggles, false);

    this.setInfo(T.compose);
    this.setButtons([{ label: T.composeButton, onClick: () => this.aliceActs() }]);
  }

  async aliceActs() {
    const T = TEXT.round2;
    this.aliceToggles.forEach((t) => t.setEnabled(false));
    this.code = this.aliceToggles.map((t) => t.value);
    this.r2 = this.code.map((bit) => ({ bit, ...measurePair(bit === 1) }));
    this.setInfo(T.aliceWorking);

    for (let i = 0; i < PAIRS; i++) {
      const box = this.aliceBoxes[i];
      if (this.r2[i].bit === 1) await box.shake();
      this.breakLink(i);
      await box.open(this.r2[i].alice, { hidden: true });
      await wait(this, 120);
    }

    this.setInfo(T.bobTurn);
    this.bobOpened = 0;
    this.bobBoxes.forEach((box, i) => box.setClickable(true, () => this.openBobBox(i)));
    this.setButtons([{ label: T.openAllButton, onClick: () => this.openAllBob() }]);
  }

  async openBobBox(i) {
    const box = this.bobBoxes[i];
    if (box.isOpen) return;
    await box.open(this.r2[i].bob);
    this.bobOpened++;
    if (this.bobOpened === PAIRS) this.bobGuesses();
  }

  async openAllBob() {
    for (let i = 0; i < PAIRS; i++) {
      if (!this.bobBoxes[i].isOpen) {
        this.openBobBox(i);
        await wait(this, 150);
      }
    }
  }

  bobGuesses() {
    const T = TEXT.round2;
    this.setButtons([]);

    if (!this.bobToggles) {
      this.bobToggles = this.makeToggles(L.bobToggleY, Array(PAIRS).fill(0), String, T.bobLabel);
    }
    this.bobToggles.forEach((t) => t.setValue(0).setMark(null).setEnabled(true));
    this.setTogglesVisible(this.bobToggles, true);

    const bobSides = this.r2.map((p) => p.bob).join(' ');
    this.setInfo(T.guess(bobSides));
    this.setButtons([{ label: T.guessButton, onClick: () => this.checkGuess() }]);
  }

  checkGuess() {
    const T = TEXT.round2;
    let correct = 0;
    this.bobToggles.forEach((t, i) => {
      const right = t.value === this.code[i];
      if (right) correct++;
      t.setEnabled(false).setMark(right ? 'right' : 'wrong');
    });
    this.stats.guesses.correct += correct;
    this.stats.guesses.total += PAIRS;

    this.setInfo(T.guessResult(correct, this.code.join('')));
    this.setButtons([{ label: T.compareButton, onClick: () => this.compareNotes() }]);
  }

  async compareNotes() {
    const T = TEXT.round2;
    const normal = { matched: 0, total: 0 };
    const shaken = { matched: 0, total: 0 };

    for (let i = 0; i < PAIRS; i++) {
      const p = this.r2[i];
      await this.aliceBoxes[i].reveal();
      this.setBadge(i, p.match ? 'match' : 'differ');

      const bucket = p.bit === 1 ? shaken : normal;
      bucket.total++;
      if (p.match) bucket.matched++;
      await wait(this, 150);
    }

    for (const key of ['normal', 'shaken']) {
      const src = key === 'normal' ? normal : shaken;
      this.stats[key].matched += src.matched;
      this.stats[key].total += src.total;
    }

    this.setInfo(T.compared(normal, shaken));
    this.setButtons([
      { label: T.againButton, onClick: () => this.startRound2() },
      { label: T.finishButton, onClick: () => this.showResults() },
    ]);
  }

  // ── Results ──────────────────────────────────────────────────

  showResults() {
    const T = TEXT.results;
    showInfoCard(this, {
      title: T.title,
      body: T.body(this.stats),
      width: 960,
      fontSize: 18,
      buttons: [
        { label: T.replayButton, onClick: () => this.scene.restart() },
        { label: T.exitButton, onClick: () => this.exitToChapters() },
      ],
    });
  }
}
