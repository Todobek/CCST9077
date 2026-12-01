// Chapter 4 – generated with AI assistance from chapter4-clock-swarm-spec.md
import Phaser from 'phaser';

export const CLOCK_SIZE = 40;
const IDLE_TINT = 0x6a7090;

/** Mix a colour with white (amount 0 = colour, 1 = white). */
const lighten = (color, amount) => {
  const c = Phaser.Display.Color.IntegerToColor(color);
  const mix = (v) => Math.round(v + (255 - v) * amount);
  return Phaser.Display.Color.GetColor(mix(c.red), mix(c.green), mix(c.blue));
};

/**
 * One atomic clock: the clock face (assets/chapter4/clock.svg), a ticking hand
 * and a coloured ring. Two looks:
 *   supply → greyed out, hand stopped
 *   tray   → full colour, hand turning, ring in its group's colour
 * Click it to call onClick(clock); the board decides what happens.
 */
export default class Clock extends Phaser.GameObjects.Container {
  constructor(scene, x, y, index, onClick) {
    super(scene, x, y);
    this.index = index;
    this.homeX = x;
    this.homeY = y;
    this.inTray = false;

    const r = CLOCK_SIZE / 2;
    this.ring = scene.add.graphics();
    this.face = scene.add.image(0, 0, 'c4-clock').setDisplaySize(CLOCK_SIZE, CLOCK_SIZE);
    this.hand = scene.add.graphics();
    this.hand.lineStyle(3, 0x2a3060, 1).lineBetween(0, 0, 0, -r + 7);
    this.hand.fillStyle(0x2a3060, 1).fillCircle(0, 0, 3);
    this.hand.angle = (index * 47) % 360; // start at different times so they don't tick in sync
    this.add([this.ring, this.face, this.hand]);

    this.spin = scene.tweens.add({
      targets: this.hand,
      angle: this.hand.angle + 360,
      duration: 2600 + (index % 7) * 230,
      repeat: -1,
      paused: true,
    });

    this.setSize(CLOCK_SIZE + 8, CLOCK_SIZE + 8);
    this.setInteractive({ cursor: 'pointer' });
    this.on('pointerup', () => onClick(this));
    this.on('pointerover', () => this.face.setScale(this.face.scaleX * 1.1));
    this.on('pointerout', () => this.face.setDisplaySize(CLOCK_SIZE, CLOCK_SIZE));

    this.setDepth(3);
    scene.add.existing(this);
    this.setSupplyLook();
  }

  setSupplyLook() {
    this.inTray = false;
    this.ring.clear();
    this.face.setTint(IDLE_TINT);
    this.setAlpha(0.55);
    this.spin.pause();
    return this;
  }

  /** Tray look: ring and a light face tint in the given colour. */
  setTrayLook(color) {
    this.inTray = true;
    this.ring.clear();
    this.ring.lineStyle(4, color, 1).strokeCircle(0, 0, CLOCK_SIZE / 2 + 3);
    this.face.setTint(lighten(color, 0.6));
    this.setAlpha(1);
    this.spin.resume();
    return this;
  }

  moveTo(x, y, duration = 260) {
    this.scene.tweens.killTweensOf(this);
    this.scene.tweens.add({ targets: this, x, y, duration, ease: 'Sine.easeInOut' });
    return this;
  }

  goHome() {
    return this.moveTo(this.homeX, this.homeY);
  }
}
