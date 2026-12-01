// Chapter 4 – generated with AI assistance from chapter4-clock-swarm-spec.md
import { COLORS, FONT_FAMILY } from '../../config.js';
import { showInfoCard } from '../../ui/InfoCard.js';
import { createTag } from './Tag.js';

const TAG_H = 26; // space for a tag pill above each paragraph
const GAP = 16; // space between sections

/**
 * showInfoCard (src/ui/InfoCard.js) with tagged paragraphs:
 *
 *   showCard(this, {
 *     title,
 *     sections: [{ tag: 'science', text: '...' }, { tag: 'story', text: '...' }],
 *     art: { height: 80, draw: (layer, cx, top) => {...} },   // optional, under the sections
 *     buttons: [{ label: 'Start', onClick: () => ... }],
 *   });
 *
 * Like Chapter 2's cards.js, the space is made by giving showInfoCard a body of blank
 * lines, so the card keeps exactly the shared look and sizing. The paragraphs are then
 * drawn into that space, each with its tag pill right above it.
 */
export function showCard(scene, { sections = [], art, width = 860, fontSize = 20, ...rest }) {
  const pad = 40;
  const textW = width - pad * 2;
  const style = {
    fontFamily: FONT_FAMILY,
    fontSize: `${fontSize}px`,
    color: COLORS.text,
    lineSpacing: 6,
    wordWrap: { width: textW },
  };

  // Measure the paragraphs first, then reserve that much space in the card.
  const texts = sections.map((s) => scene.add.text(0, 0, s.text, style));
  const contentH =
    texts.reduce((h, t) => h + TAG_H + t.height, 0) + GAP * Math.max(0, texts.length - 1) + (art ? GAP + art.height : 0);
  const lineH = fontSize * 1.2 + 6; // InfoCard uses lineSpacing 6
  const blank = ' ' + '\n '.repeat(Math.max(0, Math.ceil(contentH / lineH) - 1));

  const layer = showInfoCard(scene, { ...rest, width, fontSize, body: blank });

  // InfoCard adds [dim, panel, title, body, ...buttons] in that order.
  const bodyText = layer.list[3];
  const { width: W } = scene.scale;
  const left = (W - width) / 2 + pad;
  let y = bodyText.y;

  sections.forEach((s, i) => {
    layer.add(createTag(scene, left, y + TAG_H / 2 - 2, s.tag));
    texts[i].setPosition(left, y + TAG_H);
    layer.add(texts[i]);
    y += TAG_H + texts[i].height + GAP;
  });
  if (art) art.draw(layer, W / 2, y);

  return layer;
}
