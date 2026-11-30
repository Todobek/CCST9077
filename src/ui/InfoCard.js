import { COLORS, FONT_FAMILY } from '../config.js';
import { createButton } from './Button.js';

/**
 * Shows a centred text card over a dimmed screen (for story text, rules, results).
 * Clicking any button closes the card and then runs that button's onClick.
 *
 *   showInfoCard(this, {
 *     title: 'Round 1',
 *     body: 'Some text...\n\nNew paragraph.',
 *     buttons: [{ label: 'Start', onClick: () => this.startRound1() }],
 *   });
 */
export function showInfoCard(scene, { title, body, buttons = [], width = 860, fontSize = 20 }) {
  const { width: W, height: H } = scene.scale;
  const pad = 40;
  const btnH = 56;

  // Depth 90 keeps the chapter's back button (depth 100) clickable above the card.
  const layer = scene.add.container(0, 0).setDepth(90);

  // Full-screen dim layer that also swallows clicks to the board behind it.
  const dim = scene.add.rectangle(0, 0, W, H, 0x000000, 0.65).setOrigin(0).setInteractive();

  const titleText = scene.add
    .text(W / 2, 0, title, {
      fontFamily: FONT_FAMILY,
      fontSize: '36px',
      fontStyle: 'bold',
      color: COLORS.text,
      align: 'center',
      wordWrap: { width: width - pad * 2 },
    })
    .setOrigin(0.5, 0);

  const bodyText = scene.add
    .text(W / 2, 0, body, {
      fontFamily: FONT_FAMILY,
      fontSize: `${fontSize}px`,
      color: COLORS.text,
      lineSpacing: 6,
      wordWrap: { width: width - pad * 2 },
    })
    .setOrigin(0.5, 0);

  const cardH =
    pad + titleText.height + 20 + bodyText.height + (buttons.length ? 30 + btnH : 0) + pad;
  const top = (H - cardH) / 2;

  const panel = scene.add.graphics();
  panel.fillStyle(COLORS.panel, 0.97);
  panel.fillRoundedRect((W - width) / 2, top, width, cardH, 20);
  panel.lineStyle(3, COLORS.panelBorder, 1);
  panel.strokeRoundedRect((W - width) / 2, top, width, cardH, 20);

  titleText.y = top + pad;
  bodyText.y = titleText.y + titleText.height + 20;

  layer.add([dim, panel, titleText, bodyText]);

  const btnW = 260;
  const gap = 30;
  const totalW = buttons.length * btnW + (buttons.length - 1) * gap;
  buttons.forEach((b, i) => {
    const x = (W - totalW) / 2 + btnW / 2 + i * (btnW + gap);
    const btn = createButton(
      scene,
      x,
      top + cardH - pad - btnH / 2,
      b.label,
      () => {
        scene.tweens.killTweensOf(layer.list);
        layer.destroy();
        b.onClick?.();
      },
      { width: btnW, height: btnH, fontSize: 24 }
    );
    layer.add(btn);
  });

  layer.setAlpha(0);
  scene.tweens.add({ targets: layer, alpha: 1, duration: 200 });

  return layer;
}
