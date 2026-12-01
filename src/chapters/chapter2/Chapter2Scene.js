import BaseChapterScene from '../BaseChapterScene.js';
import { COLORS, FONT_FAMILY } from '../../config.js';
import { createButton } from '../../ui/Button.js';
import { showInfoCard } from '../../ui/InfoCard.js';
import { TRIM, trimArt, fitArt } from '../../ui/art.js';
import RuleCard from './RuleCard.js';
import StrategyWall from './StrategyWall.js';
import LoopPuzzle from './LoopPuzzle.js';
import { playDialogue } from './Dialogue.js';
import { showCard } from './cards.js';
import { QuestionCard, AnswerToken, createTag, WIN_TEXT, LOSE_TEXT } from './Tokens.js';
import {
  ROUNDS,
  TARGET,
  CLASSICAL_LIMIT,
  OPTIMAL_ANGLES,
  needsOpposite,
  classicalExpected,
  simulateClassical,
  quantumExpected,
  simulateQuantum,
  isVictory,
  formatPct,
} from './simulation.js';
import { TEXT } from './text.js';

// ─────────────────────────────────────────────────────────────
//  CHAPTER 2 · Beat the Referee   (design doc: Chapter2.md)
//
//  Files in this folder:
//   • Chapter2Scene.js – game flow (this file)
//   • text.js          – all text the player reads
//   • simulation.js    – the rules and maths (no Phaser)
//   • Tokens.js        – question cards (B / Y) and LIGHT / DARK tokens
//   • RuleCard.js      – Alice's / Bob's rule card (toggles or dials)
//   • Dial.js          – a rotatable polarizer with − / +
//   • StrategyWall.js  – Round 2: all 16 classical strategies
//   • LoopPuzzle.js    – Round 2: the Impossible Loop
//   • Dialogue.js      – story moments (portrait + line, click to advance)
//   • cards.js         – showInfoCard + a small tag and optional drawing
//   • checks.mjs       – automated checks of simulation.js (not part of the game)
//  Art: public/assets/chapter2/  (filler SVGs, swap for final art)
//
//  Flow: intro → rules → Round 1 (classical, ≥ 3 attempts) →
//        Round 2 (strategy wall → loop) → Round 3 (quantum dials) →
//        comparison → victory dialogue → real science → chapter complete
// ─────────────────────────────────────────────────────────────

const ANIMATED_ROUNDS = 5;
const ATTEMPTS_TO_UNLOCK = 3;
const LOOP_CLICKS = 5;
const LOOP_SECONDS = 20;
const SKIP_GUARD_MS = 400;

// Screen positions (game is 1280 × 720)
const L = {
  stepsY: 82,
  avatarY: 140,
  aliceX: 200,
  bobX: 1080,
  cardY: 310,
  meterY: 236,
  laneAliceX: 480,
  laneBobX: 800,
  laneQY: 300,
  laneAY: 362,
  verdictY: 402,
  reasonY: 430,
  wallTop: 268,
  wallBottom: 382,
  panel: { x: 60, y: 448, w: 1160, h: 124 },
  infoY: 605,
  buttonY: 676,
};

export default class Chapter2Scene extends BaseChapterScene {
  constructor() {
    super('Chapter2'); // must match `key` in src/data/chapters.js
  }

  preload() {
    // Filler SVGs. For final PNG art: this.load.image('c2-alice', dir + 'alice.png'), etc.
    const dir = 'assets/chapter2/';
    this.load.svg('c2-alice', dir + 'alice.svg', { width: 200, height: 200 });
    this.load.svg('c2-bob', dir + 'bob.svg', { width: 200, height: 200 });
    this.load.svg('c2-referee', dir + 'referee.svg', { width: 200, height: 200 });
    this.load.svg('c2-photon', dir + 'photon.svg', { width: 40, height: 40 });
    this.load.svg('c2-polarizer', dir + 'polarizer.svg', { width: 120, height: 120 });
  }

  create() {
    super.create();
    trimArt(this, ['c2-alice', 'c2-bob', 'c2-referee', 'c2-photon', 'c2-polarizer']);

    // Reset state every time the chapter starts (scene objects are reused on replay).
    this.actionButtons = [];
    this.aliceCard = null;
    this.bobCard = null;
    this.mode = null; // 'classical' | 'quantum'
    this.attempts = 0;
    this.busy = false;
    this.runToken = 0;
    this.skipRequested = false;
    this.pendingResolve = null;
    this.ffTween = null;
    this.temp = [];
    this.hintIndex = 0;
    this.wall = null;
    this.loop = null;
    this.loopTimer = null;
    this.loopExplained = false;

    this.roundTitle = this.add
      .text(640, 45, '', { fontFamily: FONT_FAMILY, fontSize: '26px', fontStyle: 'bold', color: COLORS.text })
      .setOrigin(0.5);
    this.buildSteps();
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

    this.buildBoard();
    this.board.setVisible(false);
    this.showIntro();
  }

  // ── Layout pieces ────────────────────────────────────────────

  buildSteps() {
    this.stepTexts = [];
    const gap = 26;
    const style = { fontFamily: FONT_FAMILY, fontSize: '15px', color: COLORS.textMuted };
    const parts = [];
    TEXT.steps.forEach((s, i) => {
      if (i) parts.push(this.add.text(0, L.stepsY, '·', style).setOrigin(0, 0.5));
      const t = this.add.text(0, L.stepsY, s, style).setOrigin(0, 0.5);
      this.stepTexts.push(t);
      parts.push(t);
    });
    const total = parts.reduce((w, p) => w + p.width, 0) + gap * (parts.length - 1) * 0.5;
    let x = 640 - total / 2;
    parts.forEach((p) => {
      p.x = x;
      x += p.width + gap * 0.5;
    });
  }

  setStep(i) {
    this.stepTexts.forEach((t, k) => {
      t.setColor(k === i ? '#4de1ff' : k < i ? COLORS.text : COLORS.textMuted);
      t.setFontStyle(k === i ? 'bold' : 'normal');
    });
  }

  buildBoard() {
    const b = (this.board = this.add.container(0, 0));
    const label = (x, y, str, style = {}) =>
      this.add.text(x, y, str, { fontFamily: FONT_FAMILY, fontSize: '16px', color: COLORS.textMuted, ...style });

    // Players and referee
    const person = (key, name, x, nameX, originX, color) => {
      b.add(fitArt(this.add.image(x, L.avatarY, key, TRIM), 80, 80));
      b.add(label(nameX, L.avatarY, name, { fontSize: '22px', fontStyle: 'bold', color }).setOrigin(originX, 0.5));
    };
    person('c2-alice', TEXT.names.alice, 110, 160, 0, '#ff9ec9');
    person('c2-bob', TEXT.names.bob, 1170, 1120, 1, '#8fe0ff');
    person('c2-referee', TEXT.names.referee, 640, 690, 0, '#ffd23f');

    // Dashed wall: Alice and Bob are separated
    const wall = this.add.graphics();
    wall.lineStyle(3, COLORS.panelBorder, 1);
    for (let y = L.wallTop; y < L.wallBottom; y += 16) wall.lineBetween(640, y, 640, Math.min(y + 9, L.wallBottom));
    b.add(wall);
    b.add(
      label(640, (L.wallTop + L.wallBottom) / 2, TEXT.wall, {
        fontSize: '13px',
        backgroundColor: '#05060f',
        padding: { x: 4, y: 2 },
      }).setOrigin(0.5)
    );

    // Centre lane: the round being shown
    this.lane = {
      aQ: new QuestionCard(this, L.laneAliceX, L.laneQY, 'BLUE').setVisible(false),
      bQ: new QuestionCard(this, L.laneBobX, L.laneQY, 'BLUE').setVisible(false),
      aA: new AnswerToken(this, L.laneAliceX, L.laneAY, 'LIGHT', { w: 130, h: 36 }).setVisible(false),
      bA: new AnswerToken(this, L.laneBobX, L.laneAY, 'LIGHT', { w: 130, h: 36 }).setVisible(false),
      verdict: label(640, L.verdictY, '', { fontSize: '26px', fontStyle: 'bold' }).setOrigin(0.5),
      reason: label(640, L.reasonY, '', { fontSize: '16px' }).setOrigin(0.5),
    };
    b.add(Object.values(this.lane));

    this.buildMeter();
    this.buildResultsPanel();
  }

  /** Round 3: live expected win % bar (0–100%) with marks at 75% and 80%. */
  buildMeter() {
    const m = (this.meter = this.add.container(0, 0).setVisible(false));
    const x0 = 380;
    const w = 520;
    const y = L.meterY;
    this.meterGeom = { x0, w };
    const label = (x, yy, str, style = {}) =>
      this.add.text(x, yy, str, { fontFamily: FONT_FAMILY, fontSize: '16px', color: COLORS.textMuted, ...style });

    m.add(label(x0, y - 22, TEXT.round3.meterLabel, { fontStyle: 'bold', color: COLORS.text }).setOrigin(0, 0.5));
    this.meterValue = label(x0 + w, y - 22, '', { fontSize: '20px', fontStyle: 'bold', color: COLORS.text }).setOrigin(1, 0.5);
    m.add(this.meterValue);
    m.add(this.add.rectangle(x0, y, w, 14, COLORS.panelBorder).setOrigin(0, 0.5));
    this.meterFill = this.add.rectangle(x0, y, 0, 14, COLORS.accent).setOrigin(0, 0.5);
    m.add(this.meterFill);

    const tick = (p, str, originX) => {
      const x = x0 + w * p;
      m.add(this.add.rectangle(x, y, 3, 26, 0xffffff));
      m.add(label(x + (originX ? -4 : 4), y + 16, str, { fontSize: '12px' }).setOrigin(originX, 0));
    };
    tick(CLASSICAL_LIMIT, TEXT.round3.classicalMark, 1);
    tick(TARGET, TEXT.round3.targetMark, 0);
    this.board.add(m);
  }

  setMeter(p) {
    const { w } = this.meterGeom;
    const above = p > TARGET;
    this.tweens.killTweensOf(this.meterFill);
    this.tweens.add({ targets: this.meterFill, width: w * p, duration: 200, ease: 'Sine.easeOut' });
    this.meterFill.setFillStyle(above ? 0x3ddc84 : COLORS.accent);
    this.meterValue.setText(`${above ? '✓ ' : ''}${formatPct(p)}`).setColor(above ? WIN_TEXT : COLORS.text);
  }

  buildResultsPanel() {
    const { x, y, w, h } = L.panel;
    const g = this.add.graphics();
    g.fillStyle(COLORS.panel, 0.92).fillRoundedRect(x, y, w, h, 16);
    g.lineStyle(2, COLORS.panelBorder, 1).strokeRoundedRect(x, y, w, h, 16);
    this.board.add(g);

    const S = TEXT.stats;
    const keys = ['attempts', 'rounds', 'wins', 'losses', 'observed', 'expected', 'target'];
    this.stats = {};
    keys.forEach((k, i) => {
      const cx = x + (w * (i + 0.5)) / keys.length;
      const lab = this.add
        .text(cx, y + 22, S[k], { fontFamily: FONT_FAMILY, fontSize: '15px', color: COLORS.textMuted })
        .setOrigin(0.5);
      const val = this.add
        .text(cx, y + 52, '—', { fontFamily: FONT_FAMILY, fontSize: '24px', fontStyle: 'bold', color: COLORS.text })
        .setOrigin(0.5);
      this.board.add([lab, val]);
      this.stats[k] = val;
    });
    this.stats.target.setText(S.targetValue);

    this.board.add(createTag(this, x + 16, y + h - 26, TEXT.tags.sim));
    const barX = x + 230;
    const barW = 760;
    this.progressGeom = { barX, barW };
    this.board.add(this.add.rectangle(barX, y + h - 26, barW, 12, COLORS.panelBorder).setOrigin(0, 0.5));
    this.progressFill = this.add.rectangle(barX, y + h - 26, 0, 12, COLORS.accent).setOrigin(0, 0.5);
    this.progressText = this.add
      .text(barX + barW + 16, y + h - 26, '', { fontFamily: FONT_FAMILY, fontSize: '15px', color: COLORS.textMuted })
      .setOrigin(0, 0.5);
    this.board.add([this.progressFill, this.progressText]);
  }

  /** Show results after n rounds; cum[n] = wins in the first n rounds. */
  showProgress(n, cum) {
    const wins = cum[n];
    this.stats.rounds.setText(String(n));
    this.stats.wins.setText(String(wins));
    this.stats.losses.setText(String(n - wins));
    this.stats.observed.setText(n ? formatPct(wins / n, 1) : '—');
    this.progressFill.width = (this.progressGeom.barW * n) / ROUNDS;
    this.progressText.setText(`${n} / ${ROUNDS}`);
  }

  resetStats() {
    ['rounds', 'wins', 'losses', 'observed'].forEach((k) => this.stats[k].setText('—'));
    this.stats.attempts.setText(String(this.attempts));
    this.stats.observed.setColor(COLORS.text);
    this.progressFill.width = 0;
    this.progressText.setText('');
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
    const w = 250;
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

  // ── Intro ────────────────────────────────────────────────────

  showIntro() {
    this.setStep(0);
    this.setTitle('');
    showCard(this, {
      tag: 'story',
      title: TEXT.intro.title,
      body: TEXT.intro.body,
      buttons: [{ label: TEXT.intro.button, onClick: () => this.showRules() }],
    });
  }

  showRules() {
    showCard(this, {
      tag: 'story',
      title: TEXT.rules.title,
      body: TEXT.rules.body,
      fontSize: 19,
      art: { height: 84, draw: (layer, cx, top) => this.drawRulesExample(layer, cx, top) },
      buttons: [{ label: TEXT.rules.button, onClick: () => this.startRound1() }],
    });
  }

  /** Two tiny examples on the rules card: B + Y same → win; B + B same → lose. */
  drawRulesExample(layer, cx, top) {
    const example = (x, qa, qb, text, win) => {
      const y = top + 46;
      layer.add([
        new QuestionCard(this, x - 150, y, qa, { w: 34, h: 44, word: false }),
        new QuestionCard(this, x - 108, y, qb, { w: 34, h: 44, word: false }),
        new AnswerToken(this, x - 30, y - 12, 'LIGHT', { w: 90, h: 24 }),
        new AnswerToken(this, x - 30, y + 14, 'LIGHT', { w: 90, h: 24 }),
        this.add
          .text(x + 24, y, text, { fontFamily: FONT_FAMILY, fontSize: '17px', fontStyle: 'bold', color: win ? WIN_TEXT : LOSE_TEXT })
          .setOrigin(0, 0.5),
      ]);
    };
    example(cx - 205, 'BLUE', 'YELLOW', TEXT.rules.exampleWin, true);
    example(cx + 195, 'BLUE', 'BLUE', TEXT.rules.exampleLose, false);
  }

  // ── Shared by Rounds 1 and 3: play 1,000 rounds ──────────────

  makeCards(mode, values) {
    this.aliceCard?.destroy();
    this.bobCard?.destroy();
    const onChange = () => this.updateExpected();
    this.aliceCard = new RuleCard(this, L.aliceX, L.cardY, { name: TEXT.names.alice, mode, values, onChange });
    this.bobCard = new RuleCard(this, L.bobX, L.cardY, { name: TEXT.names.bob, mode, values, onChange });
  }

  setCardsEnabled(enabled) {
    this.aliceCard.setEnabled(enabled);
    this.bobCard.setEnabled(enabled);
  }

  quantumAngles() {
    const a = this.aliceCard.getValues();
    const b = this.bobCard.getValues();
    return { aliceBLUE: a.BLUE, aliceYELLOW: a.YELLOW, bobBLUE: b.BLUE, bobYELLOW: b.YELLOW };
  }

  expected() {
    return this.mode === 'classical'
      ? classicalExpected(this.aliceCard.getValues(), this.bobCard.getValues()).p
      : quantumExpected(this.quantumAngles()).p;
  }

  updateExpected() {
    const p = this.expected();
    this.stats.expected.setText(formatPct(p));
    if (this.mode === 'quantum') this.setMeter(p);
  }

  /** Wait ms, or less if SKIP is pressed. */
  pause(ms) {
    return new Promise((resolve) => {
      if (this.skipRequested) return resolve();
      const ev = this.time.delayedCall(ms, () => {
        this.pendingResolve = null;
        resolve();
      });
      this.pendingResolve = () => {
        ev.remove(false);
        this.pendingResolve = null;
        resolve();
      };
    });
  }

  requestSkip() {
    // SKIP appears where PLAY was: ignore the second click of a double-click on PLAY.
    if (this.time.now - this.runStartedAt < SKIP_GUARD_MS) {
      this.setButtons([{ label: TEXT.skip, onClick: () => this.requestSkip() }]);
      return;
    }
    this.skipRequested = true;
    this.pendingResolve?.();
    this.ffTween?.complete();
  }

  pop(obj) {
    obj.setVisible(true).setScale(0);
    this.tweens.add({ targets: obj, scale: 1, duration: 180, ease: 'Back.easeOut' });
  }

  clearLane() {
    const { aQ, bQ, aA, bA, verdict, reason } = this.lane;
    [aQ, bQ, aA, bA].forEach((o) => {
      this.tweens.killTweensOf(o);
      o.setVisible(false).setScale(1);
    });
    verdict.setText('');
    reason.setText('');
    this.aliceCard?.highlight(null);
    this.bobCard?.highlight(null);
    this.temp.forEach((o) => {
      this.tweens.killTweensOf(o);
      o.destroy();
    });
    this.temp = [];
  }

  /**
   * Play 1,000 rounds with the current cards. First 5 animated, then a fast-forward.
   * Calls onDone(result, expected) when finished (also after SKIP).
   */
  async runSimulation(onDone) {
    if (this.busy) return; // PLAY can never start two simulations
    this.busy = true;
    const token = ++this.runToken;
    const alive = () => token === this.runToken && this.sys.isActive();
    this.skipRequested = false;
    this.runStartedAt = this.time.now;

    this.setCardsEnabled(false);
    const expected = this.expected();
    const result =
      this.mode === 'classical'
        ? simulateClassical(this.aliceCard.getValues(), this.bobCard.getValues())
        : simulateQuantum(this.quantumAngles());

    const cum = [0];
    result.rounds.forEach((r, i) => cum.push(cum[i] + (r.win ? 1 : 0)));

    this.resetStats();
    this.showProgress(0, cum);
    this.setInfo(this.mode === 'classical' ? TEXT.round1.running : TEXT.round3.running);
    this.setButtons([{ label: TEXT.skip, onClick: () => this.requestSkip() }]);

    for (let i = 0; i < ANIMATED_ROUNDS && !this.skipRequested; i++) {
      await this.animateRound(result.rounds[i], i);
      if (!alive()) return;
      this.showProgress(i + 1, cum);
    }

    if (!this.skipRequested) {
      this.setInfo(TEXT.fastForward);
      await this.fastForward(cum);
      if (!alive()) return;
    }

    this.setButtons([]);
    this.clearLane();
    this.showProgress(ROUNDS, cum);
    this.attempts++;
    this.stats.attempts.setText(String(this.attempts));
    const won = isVictory(result.wins, result.total);
    this.stats.observed.setColor(won ? WIN_TEXT : COLORS.text);
    this.tweens.add({ targets: this.stats.observed, scale: { from: 1.4, to: 1 }, duration: 300 });

    this.busy = false;
    onDone(result, expected);
  }

  async animateRound(r, i) {
    const { aQ, bQ, aA, bA, verdict, reason } = this.lane;
    this.clearLane();
    reason.setText(TEXT.roundLabel(i + 1, ANIMATED_ROUNDS));

    // 1. Each player gets a question (shown on their own side only)
    aQ.setQuestion(r.qa);
    bQ.setQuestion(r.qb);
    this.pop(aQ);
    this.pop(bQ);
    this.aliceCard.highlight(r.qa);
    this.bobCard.highlight(r.qb);
    await this.pause(450);

    // 2. Quantum only: each photon meets its own filter, locally
    if (this.mode === 'quantum') {
      this.photonAt(this.aliceCard.rowPosition(r.qa), r.a === 'LIGHT');
      this.photonAt(this.bobCard.rowPosition(r.qb), r.b === 'LIGHT');
      await this.pause(600);
    }

    // 3. Answers
    aA.setAnswer(r.a);
    bA.setAnswer(r.b);
    this.pop(aA);
    this.pop(bA);
    await this.pause(300);

    // 4. Win or lose, and why
    verdict.setText(r.win ? TEXT.win : TEXT.lose).setColor(r.win ? WIN_TEXT : LOSE_TEXT);
    reason.setText(`${TEXT.roundLabel(i + 1, ANIMATED_ROUNDS)}  ·  ${TEXT.reason(r.qa, r.qb, needsOpposite(r.qa, r.qb))}`);
    this.tweens.add({ targets: verdict, scale: { from: 1.3, to: 1 }, duration: 220 });
    await this.pause(950);
  }

  /** A photon drops onto a dial: it passes through (LIGHT) or is blocked (DARK). Purely local. */
  photonAt({ x, y }, passes) {
    const p = fitArt(this.add.image(x, y - 40, 'c2-photon', TRIM), 22, 22).setAlpha(0);
    const tag = this.add
      .text(x + 40, y + 26, passes ? TEXT.round3.passes : TEXT.round3.blocked, {
        fontFamily: FONT_FAMILY,
        fontSize: '13px',
        fontStyle: 'bold',
        color: passes ? '#ffd23f' : '#9aa3c7',
      })
      .setOrigin(0, 0.5)
      .setAlpha(0);
    this.temp.push(p, tag);
    const s = p.scale;
    this.tweens.chain({
      targets: p,
      tweens: [
        { alpha: 1, y: y - 4, duration: 260, ease: 'Sine.easeIn' },
        passes
          ? { y: y + 34, scale: s * 1.4, alpha: 0, duration: 300 }
          : { scale: 0, alpha: 0, duration: 260 },
      ],
    });
    this.tweens.add({ targets: tag, alpha: 1, delay: 300, duration: 150 });
  }

  /** Count up the remaining rounds (SKIP completes it at once). */
  fastForward(cum) {
    return new Promise((resolve) => {
      const counter = { n: ANIMATED_ROUNDS };
      this.ffTween = this.tweens.add({
        targets: counter,
        n: ROUNDS,
        duration: 1600,
        ease: 'Sine.easeIn',
        onUpdate: () => this.showProgress(Math.floor(counter.n), cum),
        onComplete: () => {
          this.ffTween = null;
          resolve();
        },
      });
    });
  }

  // ── Round 1: classical strategy ──────────────────────────────

  startRound1() {
    const T = TEXT.round1;
    this.setStep(1);
    this.setTitle(T.title);
    this.mode = 'classical';
    this.attempts = 0;
    this.board.setVisible(true);
    this.meter.setVisible(false);
    this.makeCards('toggle', { BLUE: 'LIGHT', YELLOW: 'LIGHT' });
    this.resetStats();
    this.updateExpected();
    this.setInfo(T.instructions);
    this.idleRound1();
  }

  idleRound1() {
    const T = TEXT.round1;
    this.setCardsEnabled(true);
    const buttons = [{ label: TEXT.play, onClick: () => this.runSimulation((r, e) => this.finishRound1(r, e)) }];
    if (this.attempts >= ATTEMPTS_TO_UNLOCK) buttons.push({ label: T.nextButton, onClick: () => this.startRound2() });
    this.setButtons(buttons);
  }

  finishRound1(result, expected) {
    const T = TEXT.round1;
    const obs = formatPct(result.p, 1);
    // A lucky run above 80% does not skip ahead: the expected value is what counts.
    let msg = isVictory(result.wins, result.total) ? T.resultLucky(obs, formatPct(expected)) : T.resultFail(obs);
    msg +=
      '\n' + (this.attempts >= ATTEMPTS_TO_UNLOCK ? T.unlocked : T.unlockHint(ATTEMPTS_TO_UNLOCK - this.attempts));
    this.setInfo(msg);
    this.idleRound1();
  }

  // ── Round 2: the Strategy Wall and the Impossible Loop ───────

  startRound2() {
    this.setStep(2);
    this.setTitle(TEXT.round2.title);
    this.clearLane();
    this.board.setVisible(false);
    this.aliceCard.setVisible(false);
    this.bobCard.setVisible(false);

    this.wall = new StrategyWall(this);
    this.setInfo(TEXT.round2.wallInstructions);
    this.setButtons([{ label: TEXT.round2.whyButton, onClick: () => this.startLoop() }]);
  }

  startLoop() {
    this.wall?.destroy();
    this.wall = null;
    this.setTitle(TEXT.loop.title);
    this.setInfo(TEXT.loop.challenge);
    this.loop = new LoopPuzzle(this, 640, 330, (clicks) => {
      if (clicks >= LOOP_CLICKS) this.time.delayedCall(400, () => this.explainLoop());
    });
    this.loopTimer = this.time.delayedCall(LOOP_SECONDS * 1000, () => this.explainLoop());
  }

  async explainLoop() {
    if (this.loopExplained) return;
    this.loopExplained = true;
    this.loopTimer?.remove(false);
    await playDialogue(this, TEXT.loopExplain);
    this.setInfo(TEXT.loop.afterExplain);
    this.setButtons([{ label: TEXT.loop.continueButton, onClick: () => this.startRound3Intro() }]);
  }

  // ── Round 3: quantum strategy ────────────────────────────────

  async startRound3Intro() {
    this.loop?.destroy();
    this.loop = null;
    this.setStep(3);
    this.setTitle(TEXT.round3.title);
    this.setInfo('');
    await playDialogue(this, TEXT.round3Intro);
    showCard(this, {
      tag: 'sim',
      title: TEXT.photons.title,
      body: TEXT.photons.body,
      art: { height: 170, draw: (layer, cx, top) => this.drawPhotonArt(layer, cx, top) },
      buttons: [{ label: TEXT.photons.button, onClick: () => this.startRound3() }],
    });
  }

  /** Alice and Bob, each with their own photon and polarizer. Nothing moves between them. */
  drawPhotonArt(layer, cx, top) {
    const y = top + 88;
    const label = (x, yy, str, color = COLORS.textMuted) =>
      this.add.text(x, yy, str, { fontFamily: FONT_FAMILY, fontSize: '15px', color }).setOrigin(0.5);
    const side = (dir, key, name, color) => {
      layer.add([
        fitArt(this.add.image(cx + dir * 290, y, key, TRIM), 72, 72),
        label(cx + dir * 290, y + 52, name, color),
        fitArt(this.add.image(cx + dir * 110, y, 'c2-polarizer', TRIM), 64, 64),
        label(cx + dir * 110, y + 52, TEXT.photons.filter),
        fitArt(this.add.image(cx + dir * 195, y, 'c2-photon', TRIM), 30, 30),
      ]);
    };
    side(-1, 'c2-alice', TEXT.names.alice, '#ff9ec9');
    side(1, 'c2-bob', TEXT.names.bob, '#8fe0ff');

    // A static note that the two photons form one entangled pair
    const g = this.add.graphics();
    g.lineStyle(2, COLORS.accent, 0.8);
    for (let x = cx - 180; x < cx + 180; x += 14) g.lineBetween(x, y - 34, Math.min(x + 7, cx + 180), y - 34);
    g.lineBetween(cx - 195, y - 18, cx - 180, y - 34);
    g.lineBetween(cx + 195, y - 18, cx + 180, y - 34);
    layer.add([g, label(cx, y - 50, TEXT.photons.entangled, '#4de1ff')]);
  }

  startRound3() {
    this.mode = 'quantum';
    this.attempts = 0;
    this.hintIndex = 0;
    this.board.setVisible(true);
    this.meter.setVisible(true);
    this.makeCards('dial', { BLUE: 0, YELLOW: 0 });
    this.resetStats();
    this.updateExpected();
    this.setInfo(TEXT.round3.instructions);
    this.idleRound3();
  }

  idleRound3() {
    const T = TEXT.round3;
    this.setCardsEnabled(true);
    this.setButtons([
      { label: T.hintButton, onClick: () => this.showHint() },
      { label: T.howButton, onClick: () => this.showHow() },
      { label: TEXT.play, onClick: () => this.runSimulation((r, e) => this.finishRound3(r, e)) },
    ]);
  }

  showHint() {
    const hints = TEXT.round3.hints;
    this.setInfo(hints[Math.min(this.hintIndex, hints.length - 1)]);
    this.hintIndex++;
    this.idleRound3();
  }

  showHow() {
    showCard(this, {
      tag: 'sim',
      title: TEXT.how.title,
      body: TEXT.how.body,
      fontSize: 19,
      buttons: [{ label: TEXT.how.button, onClick: () => this.idleRound3() }],
    });
  }

  finishRound3(result, expected) {
    const T = TEXT.round3;
    const obs = formatPct(result.p, 1);
    if (isVictory(result.wins, result.total)) {
      this.setCardsEnabled(false);
      this.setInfo(T.resultWin(obs));
      this.setButtons([{ label: T.nextButton, onClick: () => this.showComparison(result) }]);
    } else {
      this.setInfo(T.resultFail(obs, formatPct(expected)));
      this.idleRound3();
    }
  }

  // ── Ending ───────────────────────────────────────────────────

  showComparison(result) {
    const C = TEXT.comparison;
    showCard(this, {
      tag: 'sim',
      title: C.title,
      body: C.note,
      art: { height: 190, draw: (layer, cx, top) => this.drawComparison(layer, cx, top + 10, result) },
      buttons: [{ label: C.button, onClick: () => this.playVictory() }],
    });
  }

  drawComparison(layer, cx, top, result) {
    const C = TEXT.comparison;
    const best = quantumExpected(OPTIMAL_ANGLES).p;
    const rows = [
      { label: C.rows.classical, p: CLASSICAL_LIMIT, value: C.values.classical, color: COLORS.primary },
      { label: C.rows.target, p: TARGET, value: C.values.target, color: 0x9aa3c7 },
      { label: C.rows.quantum, p: best, value: C.values.quantum, color: COLORS.accent },
      { label: C.rows.you, p: result.p, value: formatPct(result.p, 1), color: 0xffd23f },
    ];
    const barX = cx - 150;
    const barW = 380; // = 100%
    rows.forEach((r, i) => {
      const y = top + 20 + i * 42;
      layer.add([
        this.add
          .text(barX - 16, y, r.label, { fontFamily: FONT_FAMILY, fontSize: '18px', fontStyle: i === 3 ? 'bold' : 'normal', color: COLORS.text })
          .setOrigin(1, 0.5),
        this.add.rectangle(barX, y, barW, 24, COLORS.panelBorder, 0.5).setOrigin(0, 0.5),
        this.add.rectangle(barX, y, barW * r.p, 24, r.color).setOrigin(0, 0.5),
        this.add
          .text(barX + barW + 14, y, r.value, { fontFamily: FONT_FAMILY, fontSize: '18px', fontStyle: 'bold', color: COLORS.text })
          .setOrigin(0, 0.5),
      ]);
    });
  }

  async playVictory() {
    this.setStep(4);
    this.setInfo('');
    await playDialogue(this, TEXT.victory);
    showCard(this, {
      tag: 'science',
      title: TEXT.science.title,
      body: TEXT.science.body,
      buttons: [{ label: TEXT.science.button, onClick: () => this.showComplete() }],
    });
  }

  showComplete() {
    const T = TEXT.complete;
    showInfoCard(this, {
      title: T.title,
      body: T.body,
      buttons: [
        { label: T.replayButton, onClick: () => this.scene.restart() },
        { label: T.exitButton, onClick: () => this.exitToChapters() },
      ],
    });
  }
}
