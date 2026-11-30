import Phaser from 'phaser';
import { COLORS, FONT_FAMILY } from '../config.js';

/**
 * Reusable rounded button.
 *
 * Usage:
 *   createButton(this, 640, 400, 'Play', () => this.scene.start('ChapterSelect'));
 *
 * Options: { width, height, fontSize, color, hoverColor }
 */
export function createButton(scene, x, y, label, onClick, options = {}) {
  const {
    width = 260,
    height = 64,
    fontSize = 28,
    color = COLORS.primary,
    hoverColor = COLORS.primaryHover,
  } = options;

  const container = scene.add.container(x, y);
  const bg = scene.add.graphics();

  const draw = (fill) => {
    bg.clear();
    bg.fillStyle(fill, 1);
    bg.fillRoundedRect(-width / 2, -height / 2, width, height, 16);
  };
  draw(color);

  const text = scene.add
    .text(0, 0, label, {
      fontFamily: FONT_FAMILY,
      fontSize: `${fontSize}px`,
      fontStyle: 'bold',
      color: '#ffffff',
    })
    .setOrigin(0.5);

  container.add([bg, text]);
  container.setSize(width, height);
  container.setInteractive(
    new Phaser.Geom.Rectangle(-width / 2, -height / 2, width, height),
    Phaser.Geom.Rectangle.Contains
  );
  container.input.cursor = 'pointer';

  container.on('pointerover', () => {
    draw(hoverColor);
    scene.tweens.add({ targets: container, scale: 1.05, duration: 120 });
  });
  container.on('pointerout', () => {
    draw(color);
    scene.tweens.add({ targets: container, scale: 1, duration: 120 });
  });
  container.on('pointerup', onClick);

  return container;
}
