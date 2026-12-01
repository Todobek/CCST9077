// Helpers for hand-drawn art (PNG from ibisPaint etc.).
//
// Drawings usually have uneven transparent margins and slightly different
// canvas sizes. trimArt() adds a 'trim' frame to each texture, cropped to the
// visible pixels, and fitArt() scales an image to fit a box without stretching.
//
//   create() {
//     trimArt(this, ['c1-ball', 'c1-alice']);
//     const ball = fitArt(this.add.image(x, y, 'c1-ball', TRIM), 28, 28);
//   }

export const TRIM = 'trim';

export function trimArt(scene, keys) {
  keys.forEach((key) => {
    const tex = scene.textures.get(key);
    if (!tex || tex.key === '__MISSING' || tex.has(TRIM)) return; // already done (e.g. on replay)

    const src = tex.getSourceImage();
    const { width: w, height: h } = src;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(src, 0, 0);
    const data = ctx.getImageData(0, 0, w, h).data;

    let minX = w, minY = h, maxX = -1, maxY = -1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (data[(y * w + x) * 4 + 3] > 20) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX < 0) tex.add(TRIM, 0, 0, 0, w, h); // fully transparent: keep whole image
    else tex.add(TRIM, 0, minX, minY, maxX - minX + 1, maxY - minY + 1);
  });
}

/** Scale an image so it fits inside maxW × maxH, keeping its proportions. */
export function fitArt(image, maxW, maxH) {
  const { width, height } = image.frame;
  return image.setScale(Math.min(maxW / width, maxH / height));
}
