// Chapter 4 – generated with AI assistance from chapter4-clock-swarm-spec.md
import BaseChapterScene from '../BaseChapterScene.js';
import { COLORS, FONT_FAMILY } from '../../config.js';
import { createButton } from '../../ui/Button.js';
import { wait } from '../../ui/anim.js';
import { trimArt } from '../../ui/art.js';
import ClockBoard, { BOARD } from './ClockBoard.js';
import NoiseStorm from './NoiseStorm.js';
import PrecisionMeter from './PrecisionMeter.js';
import GroupSelector from './GroupSelector.js';
import { playDialogue } from './Dialogue.js';
import { showCard } from './cards.js';
import {
  TOTAL_CLOCKS,
  TARGET_IDEAL,
  TARGET_NOISE,
  precisionIndependent,
  precisionEntangledIdeal,
  precisionWithNoise,
  meetsTarget,
} from './simulation.js';
import { TEXT } from './text.js';

// ─────────────────────────────────────────────────────────────
//  CHAPTER 4 · Clock Swarm   (spec: chapter4-clock-swarm-spec.md)
//
//  Files in this folder:
//   • Chapter4Scene.js   – game flow (this file)
//   • text.js            – all text the player reads
//   • simulation.js      – the formulas (no Phaser)
//   • Clock.js           – one clock (face, ticking hand, group ring)
//   • ClockBoard.js      – clock supply + clock tray + entanglement links
//   • PrecisionMeter.js  – the 0×–20× meter with target line
//   • GroupSelector.js   – Stage 3: clocks per entangled group
//   • NoiseStorm.js      – Stage 3: cosmetic storm over the tray
//   • Dialogue.js        – story moments (copied from Chapter 2's look)
//   • cards.js           – showInfoCard with tagged paragraphs
//   • Tag.js             – STORY / SIMPLIFIED SIMULATION / REAL SCIENCE pills
//   • checks.mjs         – automated checks of simulation.js (not part of the game)
//  Art: public/assets/chapter4/  (filler clock SVG; Alice / Bob copied from Chapter 2)
//
//  Flow: intro → stage1 → stage1_fail → stage2 → stage2_success →
//        stage3_storm → stage3 → stage3_success → ending
// ─────────────────────────────────────────────────────────────

const FAIL_PAUSE_MS = 800; // let the player see 4.47× before the dialogue
const STORM_DROP_MS = 1500;

// Screen positions (game is 1280 × 720)
const L = {
  stepsY: 82,
  controlsY: 520,
  infoY: 612,
  buttonY: 676,
};

export default class Chapter4Scene extends BaseChapterScene {
  constructor() {
    super('Chapter4'); // must match `key` in src/data/chapters.js
  }

  preload() {
    const dir = 'assets/chapter4/';
    this.load.image('c4-alice', dir + 'alice.png');
    this.load.image('c4-bob', dir + 'bob.png');
    this.load.svg('c4-clock', dir + 'clock.svg', { width: 128, height: 128 });
  }

  create() {
    super.create();
    trimArt(this, ['c4-alice', 'c4-bob']);

    // Reset state every time the chapter starts (scene objects are reused on replay).
    this.stage = 'intro';
    this.entangleUnlocked = false;
    this.entangled = false;
    this.groupSize = null;
    this.hintShown = false;
    this.actionButtons = [];
    this.controls = [];
    this.selector = null;

    this.roundTitle = this.add
      .text(640, 45, '', { fontFamily: FONT_FAMILY, fontSize: '26px', fontStyle: 'bold', color: COLORS.text })
      .setOrigin(0.5);
    this.buildSteps();
    this.infoText = this.add
      .text(640, L.infoY, '', {
        fontFamily: FONT_FAMILY,
        fontSize: '19px',
        color: COLORS.text,
        align: 'center',
        wordWrap: { width: 1120 },
        lineSpacing: 4,
      })
      .setOrigin(0.5);

    this.board = new ClockBoard(this, () => this.onTrayChange());
    this.board.setLocked(true);
    this.storm = new NoiseStorm(this);
    this.meter = new PrecisionMeter(this);

    this.showIntro();
  }

  update(time) {
    this.board?.update(time);
    this.storm?.update(time);
  }

  // ── Layout pieces (same as Chapter 2) ────────────────────────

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

  /** The "Restart chapter" button shown at the bottom during play. */
  showRestart() {
    this.setButtons([{ label: TEXT.restart, onClick: () => this.scene.restart() }]);
  }

  // ── Tray controls: + Add, − Remove and (Stage 2) ENTANGLE ────

  buildControls(withEntangle) {
    this.clearControls();
    const opts = { width: 180, height: 48, fontSize: 20 };
    const xs = withEntangle ? [220, 420, 650] : [330, 550];
    this.controls.push(
      createButton(this, xs[0], L.controlsY, TEXT.add, () => this.board.add(), opts),
      createButton(this, xs[1], L.controlsY, TEXT.remove, () => this.board.remove(), opts)
    );
    if (withEntangle) this.buildEntangleButton(xs[2]);
  }

  buildEntangleButton(x, pulse = true) {
    this.entangleBtn?.destroy();
    this.entangleGlow?.destroy();
    const w = 230;
    const h = 48;
    // Pulsing glow behind the button until it is first pressed
    this.entangleGlow = this.add.graphics();
    this.entangleGlow.fillStyle(COLORS.accent, 1).fillRoundedRect(x - w / 2 - 8, L.controlsY - h / 2 - 8, w + 16, h + 16, 22);
    this.entangleGlow.setAlpha(0);
    if (pulse) this.tweens.add({ targets: this.entangleGlow, alpha: 0.6, duration: 600, yoyo: true, repeat: -1 });

    const on = this.entangled;
    this.entangleBtn = createButton(this, x, L.controlsY, on ? TEXT.entangleOn : TEXT.entangleOff, () => this.toggleEntangle(x), {
      width: w,
      height: h,
      fontSize: 20,
      color: on ? 0x1f9d6a : COLORS.primary,
      hoverColor: on ? 0x2bbd82 : COLORS.primaryHover,
    });
    this.controls.push(this.entangleGlow, this.entangleBtn);
  }

  toggleEntangle(x) {
    if (this.board.locked) return;
    this.entangled = !this.entangled;
    this.tweens.killTweensOf(this.entangleGlow);
    this.controls = this.controls.filter((c) => c !== this.entangleBtn && c !== this.entangleGlow);
    this.buildEntangleButton(x, false);
    this.board.setMode({ entangled: this.entangled });
    this.onTrayChange();
  }

  clearControls() {
    this.controls.forEach((c) => {
      this.tweens.killTweensOf(c);
      c.destroy();
    });
    this.controls = [];
    this.entangleBtn = null;
    this.entangleGlow = null;
  }

  toast(text, x, y) {
    const t = this.add
      .text(x, y, text, {
        fontFamily: FONT_FAMILY,
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#05060f',
        backgroundColor: '#4de1ff',
        padding: { x: 12, y: 6 },
      })
      .setOrigin(0.5)
      .setDepth(80)
      .setAlpha(0);
    this.tweens.chain({
      targets: t,
      tweens: [
        { alpha: 1, y: y - 10, duration: 250 },
        { alpha: 1, duration: 1600 },
        { alpha: 0, duration: 400 },
      ],
      onComplete: () => t.destroy(),
    });
  }

  // ── Intro ────────────────────────────────────────────────────

  showIntro() {
    this.setStep(0);
    this.setTitle('');
    showCard(this, {
      title: TEXT.intro.title,
      sections: TEXT.intro.sections,
      fontSize: 19,
      buttons: [{ label: TEXT.intro.button, onClick: () => this.startStage1() }],
    });
  }

  // ── Precision for the current tray ───────────────────────────

  currentPrecision() {
    if (this.groupSize !== null) return precisionWithNoise(this.groupSize);
    const n = this.board.count;
    return this.entangled ? precisionEntangledIdeal(n) : precisionIndependent(n);
  }

  onTrayChange() {
    const value = this.currentPrecision();
    this.meter.setValue(value);

    if (this.stage === 'stage1') {
      if (!this.hintShown && this.board.count >= 4) {
        this.hintShown = true;
        this.meter.setHint('science', TEXT.stage1.hint);
      }
      if (this.board.count === TOTAL_CLOCKS) this.failStage1();
    } else if (this.stage === 'stage2') {
      if (meetsTarget(value, TARGET_IDEAL)) this.succeedStage2();
    }
  }

  // ── Stage 1: independent clocks ──────────────────────────────

  startStage1() {
    this.stage = 'stage1';
    this.setStep(1);
    this.setTitle(TEXT.stage1.title);
    this.setInfo(TEXT.stage1.instruction);
    this.board.setNote([{ tag: 'sim', text: TEXT.stage1.honesty }]);
    this.meter.setTarget(TARGET_IDEAL);
    this.board.setCount(0);
    this.board.setLocked(false);
    this.buildControls(false);
    this.showRestart();
    this.onTrayChange();
  }

  async failStage1() {
    this.stage = 'stage1_fail';
    this.board.setLocked(true);
    await wait(this, FAIL_PAUSE_MS);
    await playDialogue(this, TEXT.stage1Fail);
    this.startStage2();
  }

  // ── Stage 2: entanglement ────────────────────────────────────

  startStage2() {
    this.stage = 'stage2';
    this.entangleUnlocked = true;
    this.entangled = false;
    this.setStep(2);
    this.setTitle(TEXT.stage2.title);
    this.setInfo(TEXT.stage2.instruction);
    this.meter.setHint(null);
    this.board.setNote([{ tag: 'sim', text: TEXT.heisenberg.sections[1].text }]);
    // Reset to 0 so the player discovers the 10-clock threshold (spec 4.3).
    this.board.setMode({ entangled: false, groupSize: null });
    this.board.setCount(0);
    this.board.setLocked(false);
    this.buildControls(true);
    this.toast(TEXT.entangleToast, 650, L.controlsY - 52);
    this.onTrayChange();
  }

  async succeedStage2() {
    this.stage = 'stage2_success';
    this.board.setLocked(true); // the tray is locked once the target is reached
    this.clearControls();
    this.setButtons([]);
    await wait(this, 700);
    await playDialogue(this, TEXT.stage2Success);
    showCard(this, {
      title: TEXT.heisenberg.title,
      sections: TEXT.heisenberg.sections,
      buttons: [{ label: TEXT.heisenberg.button, onClick: () => this.startStorm() }],
    });
  }

  // ── Stage 3: the noise storm ─────────────────────────────────

  async startStorm() {
    this.stage = 'stage3_storm';
    this.setStep(3);
    this.setTitle(TEXT.stage3.title);
    this.setInfo('');
    this.showRestart();

    // All 20 clocks, entangled as one group (k = 20). The meter first shows the ideal 20×.
    this.entangled = true;
    this.groupSize = 20;
    this.board.setMode({ entangled: true, groupSize: 20 });
    this.board.setCount(TOTAL_CLOCKS);
    this.meter.setTarget(TARGET_NOISE);
    this.meter.setValue(precisionEntangledIdeal(TOTAL_CLOCKS));

    this.storm.start();
    this.board.setFlicker(true);
    this.board.setNote([
      { tag: 'story', text: TEXT.stage3.stormLabel },
      { tag: 'science', text: TEXT.stage3.stormCaption },
    ]);
    await wait(this, 900);
    await playDialogue(this, TEXT.stormStart);

    // The storm hits: precision drops to 2.71×.
    this.meter.setValue(precisionWithNoise(20), STORM_DROP_MS);
    await wait(this, STORM_DROP_MS);
    this.meter.setHint('sim', TEXT.stage3.allEntangled);
    this.startStage3();
  }

  startStage3() {
    this.stage = 'stage3';
    // NOTE: the spec puts the prompt "above the selector"; here it uses the info text
    // area under it, like every other instruction in the project.
    this.setInfo(TEXT.stage3.prompt);
    this.selector = new GroupSelector(this, BOARD.cx, L.controlsY - 6, (k) => this.chooseGroupSize(k));
    this.selector.select(20, false);
    this.selector.setAlpha(0);
    this.tweens.add({ targets: this.selector, alpha: 1, duration: 300 });
  }

  chooseGroupSize(k) {
    if (this.stage !== 'stage3') return;
    this.groupSize = k;
    this.board.setMode({ groupSize: k });
    const value = precisionWithNoise(k);
    this.meter.setValue(value);
    this.meter.setHint(k === 20 ? 'sim' : null, k === 20 ? TEXT.stage3.allEntangled : null);
    if (meetsTarget(value, TARGET_NOISE)) this.succeedStage3();
  }

  async succeedStage3() {
    this.stage = 'stage3_success';
    this.selector.setLocked(true);
    this.setButtons([]);
    await wait(this, 900);
    await playDialogue(this, TEXT.stage3Success);
    showCard(this, {
      title: TEXT.result.title,
      sections: TEXT.result.sections,
      buttons: [{ label: TEXT.result.button, onClick: () => this.showEnding() }],
    });
  }

  // ── Ending ───────────────────────────────────────────────────

  showEnding() {
    const E = TEXT.ending;
    this.stage = 'ending';
    this.setStep(4);
    this.setInfo('');

    // The final message is drawn large under the paragraph.
    const big = this.add
      .text(0, 0, E.finalMessage, {
        fontFamily: FONT_FAMILY,
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#4de1ff',
        align: 'center',
        lineSpacing: 6,
        wordWrap: { width: 720 },
      })
      .setOrigin(0.5, 0);

    showCard(this, {
      title: E.title,
      sections: E.sections,
      art: {
        height: big.height + 10,
        draw: (layer, cx, top) => layer.add(big.setPosition(cx, top + 6)),
      },
      buttons: [
        { label: E.replayButton, onClick: () => this.scene.restart() },
        { label: E.exitButton, onClick: () => this.exitToChapters() },
      ],
    });
  }
}
