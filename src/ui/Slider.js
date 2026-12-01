import { COLORS, FONT_FAMILY } from '../config.js';

/**
 * A horizontal slider that snaps to a list of values.
 *
 *   createSlider(this, 640, 550, {
 *     width: 700,
 *     values: [4, 8, 16, 32],
 *     onChange: (value, index) => { ... },
 *   });
 *
 * Drag the handle or click anywhere on the track.
 */
export function createSlider(scene, x, y, { width = 600, values, initialIndex = 0, onChange, showLabels = true }) {
  const container = scene.add.container(x, y);
  const left = -width / 2;
  const step = width / (values.length - 1);
  const xFor = (i) => left + i * step;

  const track = scene.add.graphics();
  const fill = scene.add.graphics();
  track.fillStyle(COLORS.panelBorder, 1);
  track.fillRoundedRect(left, -4, width, 8, 4);
  container.add([track, fill]);

  values.forEach((v, i) => {
    container.add(scene.add.circle(xFor(i), 0, 5, COLORS.panelBorder));
    if (showLabels) {
      container.add(
        scene.add
          .text(xFor(i), 20, String(v), { fontFamily: FONT_FAMILY, fontSize: '16px', color: COLORS.textMuted })
          .setOrigin(0.5, 0)
      );
    }
  });

  // Wide invisible strip so clicking the track jumps the handle there.
  const hit = scene.add.rectangle(0, 0, width + 40, 40, 0x000000, 0).setInteractive({ cursor: 'pointer' });
  container.addAt(hit, 0);

  const handle = scene.add.circle(xFor(initialIndex), 0, 16, COLORS.accent).setStrokeStyle(4, 0xffffff);
  handle.setInteractive({ cursor: 'grab', draggable: true });
  container.add(handle);

  let index = -1;
  const setIndex = (i, notify = true) => {
    i = Math.max(0, Math.min(values.length - 1, i));
    handle.x = xFor(i);
    fill.clear();
    fill.fillStyle(COLORS.accent, 1);
    fill.fillRoundedRect(left, -4, handle.x - left, 8, 4);
    if (i === index) return;
    index = i;
    if (notify) onChange?.(values[i], i);
  };
  const indexAt = (localX) => Math.round((localX - left) / step);

  handle.on('drag', (_pointer, dragX) => setIndex(indexAt(dragX)));
  hit.on('pointerdown', (pointer) => setIndex(indexAt(pointer.x - container.x)));

  setIndex(initialIndex);

  return { container, setIndex, getValue: () => values[index] };
}
