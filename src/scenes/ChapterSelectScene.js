import Phaser from 'phaser';
import { COLORS, FONT_FAMILY } from '../config.js';
import { CHAPTERS } from '../data/chapters.js';
import { createButton } from '../ui/Button.js';
import { addStarfield } from '../ui/background.js';

const CARD_W = 250;
const CARD_H = 320;
const CARD_GAP = 30;

export default class ChapterSelectScene extends Phaser.Scene {
  constructor() {
    super({ key: 'ChapterSelect' });
  }

  create() {
    const { width, height } = this.scale;

    addStarfield(this);

    this.add
      .text(width / 2, 90, 'Select a Chapter', {
        fontFamily: FONT_FAMILY,
        fontSize: '52px',
        fontStyle: 'bold',
        color: COLORS.text,
      })
      .setOrigin(0.5);

    const totalW = CHAPTERS.length * CARD_W + (CHAPTERS.length - 1) * CARD_GAP;
    const startX = (width - totalW) / 2 + CARD_W / 2;

    CHAPTERS.forEach((chapter, i) => {
      this.createCard(startX + i * (CARD_W + CARD_GAP), height / 2 + 20, chapter);
    });

    createButton(this, 110, height - 60, '← Back', () => this.goTo('MainMenu'), {
      width: 160,
      height: 50,
      fontSize: 22,
    });

    this.cameras.main.fadeIn(250, 5, 6, 15);
  }

  createCard(x, y, chapter) {
    const card = this.add.container(x, y);
    const bg = this.add.graphics();

    const draw = (borderColor, borderAlpha) => {
      bg.clear();
      bg.fillStyle(COLORS.panel, 0.9);
      bg.fillRoundedRect(-CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H, 20);
      bg.lineStyle(3, borderColor, borderAlpha);
      bg.strokeRoundedRect(-CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H, 20);
    };
    draw(COLORS.panelBorder, 1);

    const number = this.add
      .text(0, -70, String(chapter.number), {
        fontFamily: FONT_FAMILY,
        fontSize: '96px',
        fontStyle: 'bold',
        color: '#6c8cff',
      })
      .setOrigin(0.5);

    const title = this.add
      .text(0, 30, chapter.title, {
        fontFamily: FONT_FAMILY,
        fontSize: '26px',
        fontStyle: 'bold',
        color: COLORS.text,
        align: 'center',
        wordWrap: { width: CARD_W - 30 },
      })
      .setOrigin(0.5);

    const desc = this.add
      .text(0, 95, chapter.locked ? '🔒 Locked' : chapter.description, {
        fontFamily: FONT_FAMILY,
        fontSize: '17px',
        color: COLORS.textMuted,
        align: 'center',
        wordWrap: { width: CARD_W - 30 },
      })
      .setOrigin(0.5);

    card.add([bg, number, title, desc]);

    if (chapter.locked) {
      card.setAlpha(0.4);
      return card;
    }

    card.setSize(CARD_W, CARD_H);
    card.setInteractive(
      new Phaser.Geom.Rectangle(-CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H),
      Phaser.Geom.Rectangle.Contains
    );
    card.input.cursor = 'pointer';

    card.on('pointerover', () => {
      draw(COLORS.accent, 1);
      this.tweens.add({ targets: card, y: y - 10, duration: 150 });
    });
    card.on('pointerout', () => {
      draw(COLORS.panelBorder, 1);
      this.tweens.add({ targets: card, y, duration: 150 });
    });
    card.on('pointerup', () => this.goTo(chapter.key));

    return card;
  }

  goTo(key) {
    this.cameras.main.fadeOut(200, 5, 6, 15);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(key));
  }
}
