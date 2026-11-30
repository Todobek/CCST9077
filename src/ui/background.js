import Phaser from 'phaser';
import { COLORS } from '../config.js';

/**
 * Draws a slowly twinkling starfield behind everything in the scene.
 * Call at the start of create(): addStarfield(this);
 */
export function addStarfield(scene, count = 120) {
  const { width, height } = scene.scale;

  for (let i = 0; i < count; i++) {
    const star = scene.add.circle(
      Phaser.Math.Between(0, width),
      Phaser.Math.Between(0, height),
      Phaser.Math.FloatBetween(0.5, 2),
      0xffffff,
      Phaser.Math.FloatBetween(0.2, 0.9)
    );
    star.setDepth(-10);

    scene.tweens.add({
      targets: star,
      alpha: 0.1,
      duration: Phaser.Math.Between(1500, 4000),
      yoyo: true,
      repeat: -1,
      delay: Phaser.Math.Between(0, 3000),
    });
  }
}

/**
 * Draws a simple animated "atom": a nucleus with electrons on tilted orbits.
 */
export function addAtom(scene, x, y, radius = 90) {
  const g = scene.add.graphics();
  g.setDepth(-5);

  const orbits = [0, 60, 120].map((deg) => Phaser.Math.DegToRad(deg));
  let t = 0;

  const draw = () => {
    g.clear();

    // Orbits
    g.lineStyle(1.5, COLORS.accent, 0.35);
    orbits.forEach((rot) => {
      const ellipse = new Phaser.Geom.Ellipse(0, 0, radius * 2, radius * 0.7);
      const points = ellipse.getPoints(64).map((p) => rotate(p, rot, x, y));
      g.strokePoints(points, true);
    });

    // Electrons
    g.fillStyle(COLORS.accent, 1);
    orbits.forEach((rot, i) => {
      const angle = t + (i * Math.PI * 2) / 3;
      const p = { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius * 0.35 };
      const r = rotate(p, rot, x, y);
      g.fillCircle(r.x, r.y, 5);
    });

    // Nucleus
    g.fillStyle(COLORS.primary, 1);
    g.fillCircle(x, y, 12);
  };

  const onUpdate = (_time, delta) => {
    t += delta * 0.0015;
    draw();
  };
  scene.events.on('update', onUpdate);
  // Remove the listener when leaving the scene so it doesn't pile up.
  scene.events.once('shutdown', () => scene.events.off('update', onUpdate));
  draw();

  return g;
}

function rotate(p, rot, cx, cy) {
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  return { x: cx + p.x * cos - p.y * sin, y: cy + p.x * sin + p.y * cos };
}
