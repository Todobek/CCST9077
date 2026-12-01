# Exploring Quantum

A web game about quantum physics, made for CCST9077. It has 4 chapters.

**Tech stack:** Phaser 3, Vite, plain JavaScript, HTML/CSS.

## Running the game

You need [Node.js](https://nodejs.org) (version 18 or newer).

```bash
npm install      # first time only
npm run dev      # starts the game at http://localhost:5173
```

`npm run build` creates a production version in `dist/`, and `npm run preview` serves that build locally.

**Shortcut:** while `npm run dev` is running, open `http://localhost:5173/?scene=Chapter2` to skip the menus and go straight to a chapter. This works with any scene key: `MainMenu`, `ChapterSelect`, or `Chapter1` to `Chapter4`.

## Project structure

```
index.html                    page that hosts the game
src/
  main.js                     Phaser setup + list of all scenes
  config.js                   game size, colours, font (shared)
  style.css
  data/
    chapters.js               chapter titles / descriptions / locked flag
  scenes/
    MainMenuScene.js          title screen with Play button
    ChapterSelectScene.js     the 4 chapter cards
  chapters/
    BaseChapterScene.js       shared chapter setup (background, back button)
    chapter1/Chapter1Scene.js
    chapter2/Chapter2Scene.js
    chapter3/Chapter3Scene.js
    chapter4/Chapter4Scene.js
  ui/
    Button.js                 reusable button: createButton(...)
    background.js             starfield + atom animation
    InfoCard.js               pop-up text card with buttons: showInfoCard(...)
    anim.js                   await-able helpers: wait(...), tweenAsync(...)
    Slider.js                 snapping slider: createSlider(...)
public/
  assets/chapter1..4/         images, sounds, etc. for each chapter
```

## Working on a chapter

Each chapter lives in its own folder, so teammates can work on different chapters without editing the same files.

1. **Change the name or description on the chapter card:** edit `src/data/chapters.js`.
2. **Build the chapter itself:** edit `src/chapters/chapterN/ChapterNScene.js`. Replace the placeholder block in `create()` with your content. Keep `super.create()` as the first line, because it adds the background and the "← Chapters" button.
3. **Add images or sounds:** put the files in `public/assets/chapterN/` and load them in `preload()`:
   ```js
   this.load.image('photon', 'assets/chapterN/photon.png');
   ```
4. **Split a big chapter into several files:** add more `.js` files to that chapter's folder (for example, puzzles or dialogue data) and `import` them into the scene.
5. **Lock a chapter:** set `locked: true` in `chapters.js`. Its card is then greyed out and can't be clicked.

Useful helpers inside a chapter scene:

| Helper | What it does |
| --- | --- |
| `this.exitToChapters()` | fade out and go back to Chapter Select |
| `this.exitToMenu()` | fade out and go back to the Main Menu |
| `this.chapter` | this chapter's entry from `chapters.js` |
| `createButton(this, x, y, 'Label', onClick)` | add a styled button (import it from `src/ui/Button.js`) |

### Adding more scenes inside a chapter (optional)

If a chapter needs several screens (for example, a separate puzzle and quiz), create another scene class in the chapter folder, add it to the `scene` list in `src/main.js`, and switch to it with `this.scene.start('YourSceneKey')`.

## Phaser docs

- API docs: https://docs.phaser.io/api-documentation/api-documentation
- Examples: https://phaser.io/examples
