// Chapter 4 – generated with AI assistance from chapter4-clock-swarm-spec.md
import Phaser from 'phaser';
import { COLORS, FONT_FAMILY } from '../../config.js';
import { createButton } from '../../ui/Button.js';
import { TRIM, fitArt } from '../../ui/art.js';
import { createTag } from './Tag.js';
import { TEXT } from './text.js';

// Copied from Chapter 2's Dialogue.js (same look), adapted for Chapter 4:
// Bob and Alice only, and Space / Enter also advance.

// Portrait textures loaded in Chapter4Scene.preload()
const PORTRAIT = { alice: 'c4-alice', bob: 'c4-bob' };
const NAME_COLOR = { alice: '#ff9ec9', bob: '#8fe0ff' };

/**
 * A short story scene: characters speak one line at a time, click to advance.
 *
 *   await playDialogue(this, [{ speaker: 'bob', text: '...' }, { speaker: 'alice', text: '...', tag: 'science' }]);
 *
 * Each line can carry a tag ('story' by default, or 'sim' / 'science').
 * Resolves when the last line is dismissed.
 */
export function playDialogue(scene, lines) {
  const { width: W, height: H } = scene.scale;
  const panel = { x: 140, y: 430, w: 1000, h: 190 };

  // Depth 95: above info cards (90), below the chapter's back button (100).
  const layer = scene.add.container(0, 0).setDepth(95);
  const dim = scene.add.rectangle(0, 0, W, H, 0x000000, 0.55).setOrigin(0).setInteractive();

  const g = scene.add.graphics();
  g.fillStyle(COLORS.panel, 1).fillRoundedRect(panel.x, panel.y, panel.w, panel.h, 20);
  g.lineStyle(3, COLORS.panelBorder, 1).strokeRoundedRect(panel.x, panel.y, panel.w, panel.h, 20);

  // Big character portrait standing on the panel
  const portrait = scene.add.image(panel.x + 110, panel.y - 10, PORTRAIT.alice, TRIM).setOrigin(0.5, 1);
  const nameText = scene.add.text(panel.x + 230, panel.y + 26, '', {
    fontFamily: FONT_FAMILY,
    fontSize: '24px',
    fontStyle: 'bold',
  });
  const lineText = scene.add.text(panel.x + 230, panel.y + 66, '', {
    fontFamily: FONT_FAMILY,
    fontSize: '22px',
    color: COLORS.text,
    lineSpacing: 6,
    wordWrap: { width: panel.w - 260 },
  });
  const progress = scene.add
    .text(panel.x + 24, panel.y + panel.h - 22, '', { fontFamily: FONT_FAMILY, fontSize: '14px', color: COLORS.textMuted })
    .setOrigin(0, 0.5);

  layer.add([dim, g, portrait, nameText, lineText, progress]);

  return new Promise((resolve) => {
    let i = -1;
    let ready = false; // ignore clicks for a moment after each line appears (no accidental skips)
    let tag = null;

    const next = () => {
      if (!ready) return;
      ready = false;
      show(i + 1);
    };

    const onKey = (event) => {
      if (event.code === 'Space' || event.code === 'Enter' || event.code === 'NumpadEnter') next();
    };
    scene.input.keyboard?.on('keydown', onKey);

    const btn = createButton(scene, panel.x + panel.w - 100, panel.y + panel.h - 34, TEXT.next, next, {
      width: 150,
      height: 44,
      fontSize: 20,
    });
    layer.add(btn);
    dim.on('pointerup', next);
    g.setInteractive(new Phaser.Geom.Rectangle(panel.x, panel.y, panel.w, panel.h), Phaser.Geom.Rectangle.Contains);
    g.on('pointerup', next);

    const show = (k) => {
      if (k >= lines.length) {
        scene.input.keyboard?.off('keydown', onKey);
        scene.tweens.killTweensOf(layer.list);
        scene.tweens.killTweensOf(layer);
        layer.destroy();
        resolve();
        return;
      }
      i = k;
      const line = lines[k];
      portrait.setTexture(PORTRAIT[line.speaker], TRIM);
      fitArt(portrait, 170, 170);
      nameText.setText(TEXT.names[line.speaker]).setColor(NAME_COLOR[line.speaker]);
      lineText.setText(line.text);
      tag?.destroy();
      tag = createTag(scene, panel.x + 24, panel.y + 24, line.tag ?? 'story');
      layer.add(tag);
      progress.setText(lines.length > 1 ? `${k + 1} / ${lines.length}` : '');

      scene.tweens.add({ targets: portrait, y: { from: panel.y + 10, to: panel.y - 10 }, alpha: { from: 0, to: 1 }, duration: 220 });
      scene.tweens.add({ targets: lineText, alpha: { from: 0, to: 1 }, duration: 220 });
      scene.time.delayedCall(250, () => (ready = true));
    };

    // Leaving the scene mid-dialogue (← Chapters) must not leave a key listener behind.
    scene.events.once('shutdown', () => scene.input.keyboard?.off('keydown', onKey));

    layer.setAlpha(0);
    scene.tweens.add({ targets: layer, alpha: 1, duration: 200 });
    show(0);
  });
}
