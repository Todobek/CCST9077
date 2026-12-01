import { showInfoCard } from '../../ui/InfoCard.js';
import { createTag } from './Tokens.js';
import { TEXT } from './text.js';

/**
 * showInfoCard (src/ui/InfoCard.js) plus two Chapter 2 extras:
 *   tag: 'story' | 'sim' | 'science'   → small label in the card's top-left corner
 *   art: { height, draw(layer, cx, top) } → a drawn illustration under the body text
 *
 *   showCard(this, { tag: 'story', title, body, art: { height: 90, draw: (layer, cx, top) => {...} }, buttons })
 *
 * The art space is made by adding blank lines to the end of the body, so the card
 * keeps exactly the shared look and sizing.
 */
export function showCard(scene, { tag, art, body, width = 860, fontSize = 20, ...rest }) {
  const lineH = fontSize * 1.2 + 6; // InfoCard uses lineSpacing 6
  const blank = art ? '\n '.repeat(Math.ceil(art.height / lineH)) : '';
  const layer = showInfoCard(scene, { ...rest, width, fontSize, body: body + blank });

  // InfoCard adds [dim, panel, title, body, ...buttons] in that order.
  const titleText = layer.list[2];
  const bodyText = layer.list[3];
  const { width: W } = scene.scale;

  if (tag) layer.add(createTag(scene, (W - width) / 2 + 22, titleText.y - 18, TEXT.tags[tag]));
  if (art) art.draw(layer, W / 2, bodyText.y + bodyText.height - art.height);

  return layer;
}
