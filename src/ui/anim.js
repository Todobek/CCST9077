// Small promise helpers so animation sequences can be written with async/await:
//   await tweenAsync(this, { targets: box, y: 100, duration: 300 });
//   await wait(this, 500);

export const wait = (scene, ms) => new Promise((resolve) => scene.time.delayedCall(ms, resolve));

export const tweenAsync = (scene, config) =>
  new Promise((resolve) => {
    scene.tweens.add({ ...config, onComplete: () => resolve() });
  });
