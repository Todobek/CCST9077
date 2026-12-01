// Chapter 4 – generated with AI assistance from chapter4-clock-swarm-spec.md
import { FONT_FAMILY } from '../../config.js';
import { TEXT } from './text.js';

// Same pill as Chapter 2's tags, with one colour per kind (spec Section 2).
// The words always differ too, so the meaning never depends on colour alone.
// NOTE: Chapter 2 uses one colour for every tag; the spec asks for blue / yellow / purple.
export const TAG_COLORS = {
  science: '#6cb4ff', // blue
  sim: '#ffd23f', // yellow
  story: '#c79bff', // purple
};

/**
 * A small rounded label: createTag(this, x, y, 'science').
 * Hover (or tap) shows a one-line tooltip explaining the label.
 */
export function createTag(scene, x, y, kind, originX = 0) {
  const t = scene.add
    .text(x, y, TEXT.tags[kind].toUpperCase(), {
      fontFamily: FONT_FAMILY,
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#05060f',
      backgroundColor: TAG_COLORS[kind],
      padding: { x: 8, y: 3 },
    })
    .setOrigin(originX, 0.5);

  let tip = null;
  const hide = () => {
    tip?.destroy();
    tip = null;
  };
  const show = () => {
    if (tip || !t.active) return;
    const b = t.getBounds();
    const right = b.x + 380 > scene.scale.width;
    tip = scene.add
      .text(right ? b.right : b.x, b.bottom + 6, TEXT.tooltips[kind], {
        fontFamily: FONT_FAMILY,
        fontSize: '14px',
        color: '#e8ecff',
        backgroundColor: '#1d2247',
        padding: { x: 8, y: 5 },
        wordWrap: { width: 360 },
      })
      .setOrigin(right ? 1 : 0, 0)
      .setDepth(200);
  };

  t.setInteractive({ cursor: 'help' });
  t.on('pointerover', show);
  t.on('pointerout', hide);
  t.on('pointerup', () => (tip ? hide() : show()));
  t.on('destroy', hide);
  return t;
}
