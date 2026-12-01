import Phaser from 'phaser';
import { FONT_FAMILY } from '../../config.js';
import { TEXT } from './text.js';

// Drawn symbols, so nothing relies on colour alone:
//   question cards: BLUE shows a big "B", YELLOW a big "Y"
//   answers:        LIGHT is a sun (☀), DARK is a filled dark disc (●)

export const QUESTION_COLORS = { BLUE: 0x3d7bff, YELLOW: 0xffc83d };
export const WIN_COLOR = 0x3ddc84;
export const LOSE_COLOR = 0xff5c5c;
export const WIN_TEXT = '#5be3a0';
export const LOSE_TEXT = '#ff7b7b';

/** Draw the LIGHT (sun) or DARK (disc) icon centred on (x, y) into graphics g. */
export function drawAnswerIcon(g, x, y, answer, r = 9) {
  if (answer === 'LIGHT') {
    g.lineStyle(2, 0xffb300, 1);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      g.lineBetween(x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25, x + Math.cos(a) * r * 1.7, y + Math.sin(a) * r * 1.7);
    }
    g.fillStyle(0xffd23f, 1).fillCircle(x, y, r);
  } else {
    g.fillStyle(0x0a0c1a, 1).fillCircle(x, y, r * 1.3);
    g.lineStyle(2, 0xcfd6ff, 1).strokeCircle(x, y, r * 1.3);
  }
}

/** A small question card: coloured rectangle with "B" or "Y" on it. */
export class QuestionCard extends Phaser.GameObjects.Container {
  constructor(scene, x, y, question, { w = 48, h = 60, word = true } = {}) {
    super(scene, x, y);
    this.w = w;
    this.h = h;
    this.g = scene.add.graphics();
    this.letter = scene.add
      .text(0, word ? -6 : 0, '', { fontFamily: FONT_FAMILY, fontSize: `${Math.round(h * 0.5)}px`, fontStyle: 'bold' })
      .setOrigin(0.5);
    this.word = scene.add
      .text(0, h / 2 - 10, '', { fontFamily: FONT_FAMILY, fontSize: `${Math.max(9, Math.round(h * 0.17))}px`, fontStyle: 'bold' })
      .setOrigin(0.5)
      .setVisible(word);
    this.add([this.g, this.letter, this.word]);
    scene.add.existing(this);
    this.setQuestion(question);
  }

  setQuestion(q) {
    this.question = q;
    const { w, h } = this;
    const ink = q === 'BLUE' ? '#ffffff' : '#2a1f00';
    this.g.clear();
    this.g.fillStyle(QUESTION_COLORS[q], 1).fillRoundedRect(-w / 2, -h / 2, w, h, 8);
    this.g.lineStyle(2, 0xffffff, 0.6).strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
    this.letter.setText(TEXT.questionLetter[q]).setColor(ink);
    this.word.setText(TEXT.questions[q]).setColor(ink);
    return this;
  }
}

/**
 * A LIGHT / DARK answer token: pill with the icon and the word.
 * If onClick is given the token is a toggle button.
 */
export class AnswerToken extends Phaser.GameObjects.Container {
  constructor(scene, x, y, answer, { w = 120, h = 36, onClick = null } = {}) {
    super(scene, x, y);
    this.w = w;
    this.h = h;
    this.g = scene.add.graphics();
    this.icon = scene.add.graphics();
    this.label = scene.add
      .text(12, 0, '', { fontFamily: FONT_FAMILY, fontSize: `${Math.round(h * 0.48)}px`, fontStyle: 'bold' })
      .setOrigin(0.5);
    this.add([this.g, this.icon, this.label]);
    scene.add.existing(this);

    this.enabled = !!onClick;
    if (onClick) {
      this.setSize(w, h);
      this.setInteractive({ cursor: 'pointer' });
      this.on('pointerup', () => this.enabled && onClick());
      this.on('pointerover', () => this.enabled && this.setScale(1.06));
      this.on('pointerout', () => this.setScale(1));
    }
    this.setAnswer(answer);
  }

  setAnswer(answer) {
    this.answer = answer;
    const { w, h } = this;
    const light = answer === 'LIGHT';
    this.g.clear();
    this.g.fillStyle(light ? 0xfff3c4 : 0x1a1d33, 1).fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    this.g.lineStyle(2, light ? 0xffd23f : 0x8f9bd6, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    this.icon.clear();
    drawAnswerIcon(this.icon, -w / 2 + h / 2 + 2, 0, answer, h * 0.2);
    this.label.setText(TEXT.answers[answer]).setColor(light ? '#5a3d00' : '#e8ecff');
    this.label.x = h / 2 - 2; // centred in the space right of the icon
    return this;
  }

  setEnabled(enabled) {
    if (!this.input) return this;
    this.enabled = enabled;
    this.input.cursor = enabled ? 'pointer' : 'default';
    if (!enabled) this.setScale(1);
    return this;
  }
}

/** A compact picture of a rule card: "B ☀  Y ●". */
export function createCardBadge(scene, x, y, card) {
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  const style = { fontFamily: FONT_FAMILY, fontSize: '16px', fontStyle: 'bold', color: '#e8ecff' };
  const b = scene.add.text(-38, 0, 'B', style).setOrigin(0.5);
  const yy = scene.add.text(8, 0, 'Y', style).setOrigin(0.5);
  drawAnswerIcon(g, -18, 0, card.BLUE, 6);
  drawAnswerIcon(g, 28, 0, card.YELLOW, 6);
  c.add([g, b, yy]);
  return c;
}

/** A small rounded label like "Story" or "Simplified simulation". */
export function createTag(scene, x, y, text, originX = 0) {
  const t = scene.add
    .text(0, 0, text.toUpperCase(), {
      fontFamily: FONT_FAMILY,
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#05060f',
      backgroundColor: '#4de1ff',
      padding: { x: 8, y: 3 },
    })
    .setOrigin(originX, 0.5);
  t.setPosition(x, y);
  return t;
}
