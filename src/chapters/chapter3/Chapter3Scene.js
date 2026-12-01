import BaseChapterScene from '../BaseChapterScene.js';
import { COLORS, FONT_FAMILY } from '../../config.js';
import { createButton } from '../../ui/Button.js';
import { showInfoCard } from '../../ui/InfoCard.js';
import { createSlider } from '../../ui/Slider.js';
import { wait, tweenAsync } from '../../ui/anim.js';
import { trimArt } from '../../ui/art.js';
import Card, { createArrow } from './Card.js';
import Block, { BLOCK_W, BLOCK_H } from './Block.js';
import {
  makeDeck,
  classicalFlipColor,
  classicalRevealAgainst,
  firstShake,
  askOnce,
  peek,
  secondShakeAndLook,
  classicalWorstCase,
  quantumChecks,
} from './simulation.js';
import { TEXT } from './text.js';

// ─────────────────────────────────────────────────────────────
//  CHAPTER 3 · Deutsch's Game   (design doc: Chapter3.md)
//
//  Files in this folder:
//   • Chapter3Scene.js – game flow (this file)
//   • text.js          – all text the player reads
//   • simulation.js    – the rules (deck, arrows, interference)
//   • Card.js          – a playing card + its amplitude arrow
//   • Block.js         – the draggable algorithm blocks (Round 2)
//  Art: public/assets/chapter3/  (filler SVGs, swap for final art)
//
//  Flow: intro cards → Round 1 (classical) → Round 2 intro card →
//        Round 2 (quantum, repeatable) → Round 3 (scale up) → results
// ─────────────────────────────────────────────────────────────

const N = 4; // cards in Rounds 1 and 2
const MAX_CHECKS = 2;
const DECK_SIZES = [4, 8, 16, 32, 64, 128, 256, 512, 1024];

// Which block each track slot accepts (Round 2)
const ACCEPTS = [['shake1'], ['ask'], ['peek', 'shake2']];
const BLOCKS = [
  { id: 'shake1', color: 0x3d6be0 },
  { id: 'ask', color: 0x8a4fd8 },
  { id: 'peek', color: 0x5b6178 },
  { id: 'shake2', color: 0x1f9d8a },
];

// Screen positions (game is 1280 × 720)
const L = {
  counterY: 92,
  r1CardX: (i) => 445 + i * 130,
  r1CardY: 290,
  r2CardX: (i) => 175 + i * 130,
  r2CardY: 215,
  panel: { x: 740, y: 135, w: 440, h: 165 },
  spotX: (i) => 840 + i * 80,
  spotY: 220,
  trackY: 390,
  slotX: [400, 655, 910],
  paletteY: 495,
  paletteX: [300, 545, 790, 1035],
  infoY: 600,
  buttonY: 676,
};

export default class Chapter3Scene extends BaseChapterScene {
  constructor() {
    super('Chapter3');
  }

  preload() {
    const dir = 'assets/chapter3/';
    this.load.image('c3-card-back', dir + 'card_back.png');
    this.load.image('c3-card-red', dir + 'card_red.png');
    this.load.image('c3-card-black', dir + 'card_black.png');
  }

  create() {
    super.create();
    trimArt(this, ['c3-card-back', 'c3-card-red', 'c3-card-black']);

    // Reset state every time the chapter starts (scene objects are reused on replay).
    this.actionButtons = [];
    this.r2ui = null;
    this.blocks = null;
    this.temp = []; // short-lived objects from Round 2 animations

    this.roundTitle = this.add
      .text(640, 45, '', { fontFamily: FONT_FAMILY, fontSize: '26px', fontStyle: 'bold', color: COLORS.text })
      .setOrigin(0.5);
    this.counter = this.add
      .text(640, L.counterY, '', { fontFamily: FONT_FAMILY, fontSize: '20px', color: COLORS.textMuted })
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

    this.cards = Array.from({ length: N }, (_, i) => new Card(this, L.r1CardX(i), L.r1CardY, 'red'));
    this.cards.forEach((c) => c.setVisible(false));

    this.showIntro();
  }

  // ── Helpers ──────────────────────────────────────────────────

  setTitle(text) {
    this.roundTitle.setText(text);
  }

  setInfo(text) {
    this.infoText.setText(text);
  }

  updateCounter(pulse = false) {
    this.counter.setText(TEXT.counter(this.checks, MAX_CHECKS));
    if (pulse) this.tweens.add({ targets: this.counter, scale: { from: 1.4, to: 1 }, duration: 300 });
  }

  /** Replace the buttons at the bottom. Each click clears the buttons first (no double clicks). */
  setButtons(buttons = []) {
    this.actionButtons.forEach((b) => {
      this.tweens.killTweensOf(b);
      b.destroy();
    });
    const w = 270;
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
        { width: w, height: 50, fontSize: 21 }
      )
    );
  }

  label(x, y, str, style = {}) {
    return this.add.text(x, y, str, { fontFamily: FONT_FAMILY, fontSize: '16px', color: COLORS.textMuted, ...style });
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
              title: TEXT.game.title,
              body: TEXT.game.body,
              buttons: [{ label: TEXT.game.button, onClick: () => this.startRound1() }],
            }),
        },
      ],
    });
  }

  // ── Round 1: classical, flip cards one by one ────────────────

  startRound1() {
    const T = TEXT.round1;
    this.setTitle(T.title);
    this.checks = 0;
    this.seen = [];
    this.updateCounter();

    // Colours are dealt as cards are flipped (see simulation.js), so the
    // face-down cards start with a placeholder colour.
    this.cards.forEach((card, i) => {
      card.setColor('red').setPosition(L.r1CardX(i), L.r1CardY).setVisible(true);
      card.setClickable(true, () => this.flipRound1(i));
    });

    this.setInfo(T.instructions);
    this.setButtons([]);
  }

  async flipRound1(i) {
    const T = TEXT.round1;
    if (this.checks >= MAX_CHECKS) return;

    const card = this.cards[i];
    card.setColor(classicalFlipColor(this.seen));
    this.checks++;
    this.seen.push(card.color);
    this.updateCounter(true);
    if (this.checks >= MAX_CHECKS) this.cards.forEach((c) => c.setClickable(false));

    await card.flip();

    if (this.checks < MAX_CHECKS) {
      this.setInfo(T.afterFirst(card.color));
      return;
    }

    this.setInfo(T.sawSame(this.seen[0]));
    this.setButtons([
      { label: T.answerSame, onClick: () => this.answerRound1('same') },
      { label: T.answerMixed, onClick: () => this.answerRound1('mixed') },
    ]);
  }

  async answerRound1(answer) {
    const T = TEXT.round1;
    const { type, unflippedColor } = classicalRevealAgainst(answer, this.seen[0]);
    this.deck = { type };
    for (const card of this.cards) {
      if (!card.faceUp) {
        card.setColor(unflippedColor);
        card.flip();
        await wait(this, 120);
      }
    }
    this.setInfo(T.verdict(answer === this.deck.type, this.deck.type));
    this.setButtons([
      { label: T.againButton, onClick: () => this.startRound1() },
      {
        label: T.nextButton,
        onClick: () =>
          showInfoCard(this, {
            title: TEXT.round2Intro.title,
            body: TEXT.round2Intro.body,
            buttons: [{ label: TEXT.round2Intro.button, onClick: () => this.startRound2() }],
          }),
      },
    ]);
  }

  // ── Round 2: quantum, build the algorithm from blocks ────────

  buildRound2UI() {
    const T = TEXT.round2;
    const ui = [];

    // Note under the cards
    ui.push(
      this.label(L.r2CardX(1.5), L.r2CardY + 95, T.arrowsNote, { fontSize: '14px', align: 'center', wordWrap: { width: 480 } })
        .setOrigin(0.5, 0)
    );

    // Measurement panel with the landing spots
    const { x, y, w, h } = L.panel;
    const panel = this.add.graphics();
    panel.fillStyle(COLORS.panel, 0.9).fillRoundedRect(x, y, w, h, 16);
    panel.lineStyle(2, COLORS.panelBorder, 1).strokeRoundedRect(x, y, w, h, 16);
    ui.push(panel);
    ui.push(this.label(x + w / 2, y + 18, T.measureTitle, { fontSize: '18px', color: COLORS.text }).setOrigin(0.5));
    for (let i = 0; i < N; i++) {
      const isStart = i === 0;
      ui.push(
        this.add.circle(L.spotX(i), L.spotY, 26, 0x0d1230).setStrokeStyle(3, isStart ? 0xffd23f : COLORS.panelBorder)
      );
      ui.push(
        this.label(L.spotX(i), L.spotY + 32, isStart ? T.startLabel : T.otherLabel, {
          fontSize: '14px',
          color: isStart ? '#ffd23f' : COLORS.textMuted,
        }).setOrigin(0.5, 0)
      );
    }

    // Track with three slots
    ui.push(this.label(110, L.trackY, T.trackLabel, { fontSize: '16px', align: 'center' }).setOrigin(0.5));
    L.slotX.forEach((sx, i) => {
      const g = this.add.graphics();
      g.lineStyle(2, COLORS.panelBorder, 1);
      g.fillStyle(0x0d1230, 0.8);
      g.fillRoundedRect(sx - BLOCK_W / 2 - 4, L.trackY - BLOCK_H / 2 - 4, BLOCK_W + 8, BLOCK_H + 8, 14);
      g.strokeRoundedRect(sx - BLOCK_W / 2 - 4, L.trackY - BLOCK_H / 2 - 4, BLOCK_W + 8, BLOCK_H + 8, 14);
      ui.push(g);
      ui.push(this.label(sx, L.trackY, String(i + 1), { fontSize: '26px', fontStyle: 'bold', color: '#2c3570' }).setOrigin(0.5));
      if (i < 2) {
        ui.push(this.label(sx + 127.5, L.trackY, '→', { fontSize: '22px' }).setOrigin(0.5));
      }
    });

    // Palette of blocks
    ui.push(this.label(110, L.paletteY, T.paletteLabel, { fontSize: '16px' }).setOrigin(0.5));
    this.blocks = BLOCKS.map(
      (b, i) =>
        new Block(this, L.paletteX[i], L.paletteY, { id: b.id, label: T.blocks[b.id], color: b.color }, (block) =>
          this.onBlockDrop(block)
        )
    );

    this.r2ui = ui;
  }

  clearTemp() {
    this.temp.forEach((o) => {
      this.tweens.killTweensOf(o);
      o.destroy();
    });
    this.temp = [];
  }

  startRound2() {
    this.setTitle(TEXT.round2.title);
    if (!this.r2ui) this.buildRound2UI();
    this.clearTemp();
    this.blocks.forEach((b) => b.reset());

    this.deck = makeDeck(N);
    this.checks = 0;
    this.updateCounter();
    this.step = 0;
    this.busy = false;
    this.arrows = null;

    this.cards.forEach((card, i) => {
      card.setColor(this.deck.cards[i]).setClickable(false).setVisible(true);
      this.tweens.add({ targets: card, x: L.r2CardX(i), y: L.r2CardY, duration: 400, ease: 'Sine.easeInOut' });
    });

    this.setInfo(TEXT.round2.start);
    this.setButtons([]);
  }

  onBlockDrop(block) {
    const T = TEXT.round2;
    if (this.busy || this.step >= ACCEPTS.length) {
      block.goHome();
      return;
    }

    const nearTrack =
      Math.abs(block.y - L.trackY) < 70 && block.x > L.slotX[0] - BLOCK_W && block.x < L.slotX[2] + BLOCK_W;
    if (!block.wasClicked && !nearTrack) {
      block.goHome();
      return;
    }

    if (!ACCEPTS[this.step].includes(block.id)) {
      block.goHome();
      this.setInfo(T.wrongBlock[this.step]);
      return;
    }

    block.setLocked(true).setDepth(0);
    block.moveTo(L.slotX[this.step], L.trackY);
    this.runStep(block.id);
  }

  async runStep(id) {
    const T = TEXT.round2;
    this.busy = true;

    if (id === 'shake1') {
      await this.shakeCards();
      this.arrows = firstShake(N);
      await Promise.all(this.cards.map((c, i) => wait(this, i * 100).then(() => c.showArrow())));
      this.setInfo(T.afterShake1);
    } else if (id === 'ask') {
      this.arrows = askOnce(this.deck.cards, this.arrows);
      this.checks++;
      this.updateCounter(true);
      await Promise.all(this.cards.filter((c) => c.color === 'red').map((c) => c.flipArrow()));
      this.setInfo(T.afterAsk);
    } else if (id === 'peek') {
      await this.doPeek();
    } else if (id === 'shake2') {
      await this.doInterference();
    }

    this.step++;
    this.busy = false;
  }

  async shakeCards() {
    await tweenAsync(this, {
      targets: this.cards,
      angle: { from: -6, to: 6 },
      duration: 60,
      yoyo: true,
      repeat: 3,
    });
    this.cards.forEach((c) => c.setAngle(0));
  }

  async doPeek() {
    const T = TEXT.round2;
    const k = peek(N);

    this.cards.forEach((c, i) => {
      c.hideArrow();
      if (i !== k) this.tweens.add({ targets: c, alpha: 0.2, duration: 400 });
    });
    const chosen = this.cards[k];
    await tweenAsync(this, { targets: chosen, scale: 1.12, duration: 300, ease: 'Back.easeOut' });
    const q = this.label(chosen.x, chosen.y, '?', { fontSize: '64px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5);
    this.temp.push(q);

    this.setInfo(T.peekResult(k + 1));
    await wait(this, 1400);

    showInfoCard(this, {
      title: T.peekPopup.title,
      body: T.peekPopup.body,
      buttons: [{ label: T.peekPopup.button, onClick: () => this.startRound2() }],
    });
  }

  async doInterference() {
    const T = TEXT.round2;
    await this.shakeCards();

    const { amplitude, landsOnStart } = secondShakeAndLook(this.arrows);
    const sx = L.spotX(0);
    const sy = L.spotY;

    // 1. Every card's arrow travels to the start spot
    const clones = this.cards.map((c, i) => {
      const a = createArrow(this, c.x, c.y, this.arrows[i]);
      this.temp.push(a);
      c.hideArrow();
      return a;
    });
    await Promise.all(
      clones.map((a, i) =>
        tweenAsync(this, {
          targets: a,
          x: sx + (i - 1.5) * 12,
          y: sy,
          scale: 0.55,
          duration: 700,
          delay: i * 120,
          ease: 'Sine.easeInOut',
        })
      )
    );

    // 2. They add up, or cancel out
    const label = this.label(L.panel.x + L.panel.w / 2, L.panel.y + L.panel.h - 14, '', {
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#4de1ff',
    }).setOrigin(0.5, 1);
    this.temp.push(label);

    if (amplitude !== 0) {
      await tweenAsync(this, { targets: clones, x: sx, duration: 200 });
      clones.forEach((a) => a.setVisible(false));
      const big = createArrow(this, sx, sy, Math.sign(amplitude), 70).setScale(0);
      this.temp.push(big);
      await tweenAsync(this, { targets: big, scale: 0.8, duration: 350, ease: 'Back.easeOut' });
      label.setText(T.addUp);
      await wait(this, 700);
      await tweenAsync(this, { targets: big, alpha: 0.3, duration: 250 });
    } else {
      await tweenAsync(this, { targets: clones, alpha: 0.3, duration: 120, yoyo: true, repeat: 2 });
      await tweenAsync(this, { targets: clones, scale: 0, alpha: 0, duration: 350 });
      label.setText(T.cancel).setColor('#ffb84d');
      await wait(this, 700);
    }

    // 3. Look: the result lands on a spot
    const target = landsOnStart ? 0 : 1 + Math.floor(Math.random() * (N - 1));
    const ball = this.add.circle(L.spotX(target), L.panel.y + 45, 11, 0xffd23f).setStrokeStyle(2, 0xffffff).setAlpha(0);
    this.temp.push(ball);
    await tweenAsync(this, { targets: ball, alpha: 1, duration: 150 });
    await tweenAsync(this, { targets: ball, y: sy, duration: 600, ease: 'Bounce.easeOut' });
    const ring = this.add.circle(L.spotX(target), sy, 26).setStrokeStyle(4, 0xffffff);
    this.temp.push(ring);
    this.tweens.add({ targets: ring, scale: 1.4, alpha: 0, duration: 700, repeat: 1 });

    this.setInfo(landsOnStart ? T.resultSame : T.resultMixed);

    // 4. Turn the cards over to confirm
    await wait(this, 900);
    for (const card of this.cards) {
      card.flip();
      await wait(this, 120);
    }

    this.setButtons([
      { label: T.againButton, onClick: () => this.startRound2() },
      { label: T.nextButton, onClick: () => this.startRound3() },
    ]);
  }

  // ── Round 3: scale up the deck ───────────────────────────────

  startRound3() {
    const T = TEXT.round3;

    // Remove Round 2 objects
    this.clearTemp();
    this.r2ui.forEach((o) => o.destroy());
    this.blocks.forEach((b) => b.destroy());
    this.r2ui = null;
    this.blocks = null;
    this.cards.forEach((c) => c.setVisible(false));
    this.counter.setText('');

    this.setTitle(T.title);
    this.setInfo(T.instructions);

    this.grid = this.add.graphics();
    this.deckLabel = this.label(640, 338, '', { fontSize: '24px', fontStyle: 'bold', color: COLORS.text }).setOrigin(0.5);

    this.bars = {
      classical: this.makeBar(400, T.classicalLabel, COLORS.primary),
      quantum: this.makeBar(458, T.quantumLabel, COLORS.accent),
    };

    createSlider(this, 640, 528, {
      width: 800,
      values: DECK_SIZES,
      onChange: (n) => this.updateRound3(n),
    });

    this.setButtons([{ label: T.finishButton, onClick: () => this.showResults() }]);
  }

  makeBar(y, label, color) {
    this.label(250, y, label, { fontSize: '17px', color: COLORS.text, align: 'right' }).setOrigin(1, 0.5);
    const rect = this.add.rectangle(280, y, 8, 34, color).setOrigin(0, 0.5);
    const count = this.label(296, y, '', { fontSize: '20px', fontStyle: 'bold', color: COLORS.text }).setOrigin(0, 0.5);
    return { rect, count };
  }

  updateRound3(n) {
    const T = TEXT.round3;
    this.drawDeck(n);
    this.deckLabel.setText(T.deckSize(n));

    const maxChecks = classicalWorstCase(DECK_SIZES.at(-1));
    const maxW = 760;
    const setBar = (bar, checks) => {
      const width = Math.max(8, (maxW * checks) / maxChecks);
      bar.count.setText(T.checks(checks));
      const from = { w: bar.rect.width };
      this.tweens.add({
        targets: from,
        w: width,
        duration: 300,
        ease: 'Sine.easeOut',
        onUpdate: () => {
          bar.rect.setSize(from.w, 34);
          bar.count.x = bar.rect.x + from.w + 14;
        },
      });
    };
    setBar(this.bars.classical, classicalWorstCase(n));
    setBar(this.bars.quantum, quantumChecks(n));
  }

  /** Draw n face-down mini cards in a grid. */
  drawDeck(n) {
    const areaW = 1000;
    const areaH = 200;
    const cx = 640;
    const cy = 210;

    const cols = Math.ceil(Math.sqrt((n * areaW) / areaH));
    const rows = Math.ceil(n / cols);
    const cell = Math.min(areaW / cols, areaH / rows, 120);
    const cw = cell * 0.62;
    const ch = cell * 0.88;
    const left = cx - (cols * cell) / 2;
    const top = cy - (rows * cell) / 2;

    const g = this.grid;
    g.clear();
    g.fillStyle(0x232c6e, 1);
    g.lineStyle(cell > 30 ? 2 : 1, 0x9fb2ff, 1);
    for (let i = 0; i < n; i++) {
      const x = left + (i % cols) * cell + (cell - cw) / 2;
      const y = top + Math.floor(i / cols) * cell + (cell - ch) / 2;
      const r = Math.min(6, cell * 0.08);
      g.fillRoundedRect(x, y, cw, ch, r);
      if (cell > 12) g.strokeRoundedRect(x, y, cw, ch, r);
    }
  }

  // ── Results ──────────────────────────────────────────────────

  showResults() {
    const T = TEXT.results;
    showInfoCard(this, {
      title: T.title,
      body: T.body,
      width: 1000,
      fontSize: 18,
      buttons: [
        { label: T.replayButton, onClick: () => this.scene.restart() },
        { label: T.exitButton, onClick: () => this.exitToChapters() },
      ],
    });
  }
}
