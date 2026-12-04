# freefall

A casual arcade game inspired by the 16-bit era: a page and its TypeScript in `app/`, bundled and served by Vite (`vite.config.ts`).
The markup is written as lit-html templates: the page in `app/src/page/page.ts`, each custom element's insides in its own `render()`; `app/index.html` has an empty body.
New graphics should look like 16-bit era pixel art, like the welcome logo.
Colours live only in `app/resources/styles/theme.css`, as CSS variables of the one default theme; the canvas reads them through `readTheme()` in `app/src/theme/theme.ts`.
The sizes the code also needs (`--board-width`, `--board-height`, `--board-frame`, `--hud-life-size`) live only in `app/resources/styles/style.css`; the code reads them through `readLayout()` in `app/src/layout/layout.ts`. The board is drawn in art pixels of 1 × 1 unit (`ART_PIXEL` in `app/src/pixel-art/pixel-art.ts`), so its 300 × 500 units are 300 × 500 art pixels, from sprites drawn once when the page loads, each in its domain's folder (e.g. `app/src/ball/ball-sprite.ts`) and gathered by `app/src/renderer/sprites.ts`.

## Code structure

- The code is grouped by domain: each game object has its own folder in `app/src`, holding its behaviour, its sprite, its own helpers and constants, and their tests.
  For example `app/src/ball/` holds `ball.ts` (the `Ball` class), `ball-sprite.ts` (its image, drawn once, and how it is put on the board) and `ball-pixels.ts` (its shading), each with its test.
  A new object, such as a spike trap, gets a new folder (`app/src/spikes/`), not a place in a shared folder.
  Each kind of platform has its own subfolder of `app/src/platform/` (e.g. `basic-platform/`); the platform generator, which every kind shares, stays in `app/src/platform/` itself.
  Likewise each kind of item has its own subfolder of `app/src/item/` (e.g. `life/` for the heart, `life.ts` and `life-sprite.ts`); the `Item` types, which every kind shares, stay in `app/src/item/item.ts`.
- Code shared by several domains has its own folder: `geometry/` (points, sizes, rectangles), `pixel-art/` (art pixels and sprite canvases), `canvas/`, `theme/`, `layout/`.
- The renderer is a visitor (`app/src/renderer/board-visitor.ts`): everything drawn on the board is a `BoardElement` whose `accept(visitor)` calls its own `visit…` method, and `Renderer` implements `BoardVisitor` by handing each element to its domain's sprite.
  A new kind of element adds one `visit…` method to `BoardVisitor`.
  The visitor's methods take small shape types defined next to it (`BallShape`, `PlatformShape`), so it imports no domain folder and no import goes in a circle.
- No circular imports, type-only ones included: when a shared type would close a loop, it goes in a file of its own.
- Collisions go through the collision engine in `app/src/collision/`, which knows only collision zones (circles, rectangles, the board edges), never a domain class.
  The ball is a circle; a collider can have any kind of zone.
  Each frame the engine follows the ball's path from where it was to where it is now against each collider in turn, so a fast ball cannot skip past one, and reports the first contact: what was hit, the side or corner, and where.
  What a hit does goes through a second visitor: a collider's `collide` calls `onSolid` (a platform), `onTrap` (the spikes) or `onWall` (the board edges), and `Ball` implements those responses.
  Only the ball collides; other objects never hit each other.
  A solid has a `friction`, per tick like its `speed`: the ball keeps the friction of the platform it last landed on for a few moves (`GROUND_MOVES`), and it adds to the ball's own air friction when the ball brakes and is taken from its acceleration when it speeds up, so a sticky platform (positive) slows the ball and a slippery one (negative) speeds it up. The basic platform's is 0. The rule is `nextSidewaysSpeed` in `app/src/ball/sideways.ts`.
  A new kind of object gets a collision zone and one of these responses, or a new `on…` method when none fits.
- Items are the things a platform can carry, good or bad (the heart in `app/src/item/life/` gives a life; a later skull could take one). An item is an `Item` (`app/src/item/item.ts`): it has its `kind`, rides on its platform (its `carrier`), collides through `onPickup`, and `applyTo` does its effect on the game (an `ItemTarget`). A new kind adds an entry to the `ItemKind` object (`as const`), its subfolder of `app/src/item/`, its factory in `app/src/object-generator/item-factories.ts`, its pickup sound in `PICKUP_SOUNDS` of `app/src/game.ts`, and its chances in the config.
- What appears and how often is set in one file, `app/resources/config/game-config.json`: per platform kind the chance per generator tick (200 ms) that one is made, and per item kind the chance that a new platform of that kind carries it (one roll per platform, the kinds' chances stacked, so a platform carries at most one item); also the lives a game starts with and can reach, and how long the ball passes through platforms after it loses a life (`respawn.passThroughMs`; it blinks meanwhile, and goes on passing through until it is clear of every platform), and how things move (`motion`, per second: how fast platforms rise in px/s, the ball's gravity in px/s², its top sideways speed in px/s, and its sideways acceleration and air friction in px/s²). `app/src/game-config/game-config.ts` types it as `GAME_CONFIG`, which only `game.ts` and its test import: it hands it to `createGame` (`app/src/game-session/game-session.ts`, home of the `Game` class), which gives the spawning part to the `ObjectGenerator` (`app/src/object-generator/`), which uses the `PlatformGenerator` for where the next platform goes, and the lives and the respawn time to the game. `createGame` turns `motion` into steps per game tick (20 ms) once, with `toTickMotion` (`app/src/game-session/tick-motion.ts`), and hands them to the `PlatformGenerator` and the `Ball`; `game.ts` does the same once for the starfield, whose layers rise at a share of the platform speed. The benchmark reads the JSON file itself.

## Sound

- Sound effects are WAV files (mono, 16-bit, 22 kHz) in `app/resources/sounds/`, imported by `app/src/game.ts`, so Vite bundles them. Replacing a sound means overwriting its file. WAV, not a compressed format: the effects are short, start without a decoder's delay and keep their hard square-wave edges.
- `app/src/sound/sound-effects.ts` loads and decodes each file once when the page loads and plays it through the Web Audio API, all through one volume. Browsers start audio only after the player acts, so the Start click and letting go of the Effects volume slider resume it. Without Web Audio it stays silent.
- A game object does not play sounds itself: it calls a callback (the ball's `bouncedHard`, the game's `lifeLostListener` and `itemPickedUpListener`, which gets the item's kind) and `game.ts` plays the sound. Which sound each item kind makes is in `PICKUP_SOUNDS` in `game.ts` (the heart plays `heart.wav`). A new effect adds an entry to the `SoundEffect` object (`as const`), its file and that callback.
- The Effects volume slider of the Settings screen controls the effects (not saved across reloads), in tenths from 0 (silent) to full; letting go of the slider plays a sample bounce. Checking Mute all silences everything and locks both volume sliders at their levels; unchecking it brings those levels back. Music is not there yet.
- jsdom has no Web Audio: tests use the fakes in `app/src/test/fixtures/audio.ts`.

## Commands

- Package manager: pnpm (version in `packageManager` in package.json). Never use npm or yarn, and never commit a `package-lock.json`.
- Install: `pnpm install`
- Build: `pnpm build` (`vite build`) bundles what `app/index.html` loads (`app/src/game.ts` and everything it imports, and the stylesheet) into `dist/index.html` and hashed files in `dist/assets/`, with relative paths (`base: './'`). The tests and `app/src/test/fixtures/fixtures.ts` are not imported by the game, so they are not in the bundle. `tsc` only type checks.
- Third-party notices: `third-party-notices.ts` (a Vite plugin in `vite.config.ts`) reads the license file of every package in `dependencies` of package.json and their own dependencies (not `@types/*`), writes them to `dist/THIRD-PARTY-NOTICES.txt` and gives them to the Licenses screen (`app/src/licenses/`) as the module `virtual:third-party-notices` (Jest maps it to `app/src/test/third-party-notices-stub.ts`). A package whose code or files end up in `dist/` goes in `dependencies`, everything else in `devDependencies`. A package without a license file fails the build.
- Sources import each other without a file ending (`../ball/ball`); Vite and Jest find the `.ts` file.
- esbuild is still installed, as an optional peer of Vite and ts-jest. Its install script stays off (`allowBuilds` in `pnpm-workspace.yaml`): it is not needed, because its binary comes as a platform package.
- Develop: `pnpm dev` (Vite's dev server at http://localhost:5173, updates the page on every save).
- Run the built game: `pnpm start` (builds, then serves `dist/` with `vite preview`), then open http://localhost:8080
- Test: `pnpm test` (Jest with ts-jest, jsdom); type check: `pnpm typecheck`.
- Jest runs on the jsdom installed in the project through `jest-environment.ts` (built on `@jest/environment-jsdom-abstract`), not on `jest-environment-jsdom`, which still pins jsdom 26 and with it the deprecated `whatwg-encoding`. Update jsdom with `pnpm add -D jsdom@latest`.
- lit-html is published only as ES modules; `jest.config.ts` lets ts-jest turn it into CommonJS (`transformIgnorePatterns`). lit-html remembers what it rendered into a container, so a test that renders the page again gives it a new `document.body`, and it draws one `Math.random()` number when it loads.
- The tests draw on real canvases: jsdom uses `@napi-rs/canvas`, its optional peer, which comes as a ready-made binary in a platform package with no install script. Tests check the colours of the drawn pixels (`pixelAt`, `pixelsOf` in `app/src/test/fixtures/fixtures.ts`), not the calls that drew them.
- Each component (a game object as in `## Code structure`, or a part of the page such as the hud or the menu) has its own folder in `app/src`, holding its code and its tests (e.g. `app/src/ball/ball.ts` and `app/src/ball/ball.test.ts`). Test scaffolding shared by the tests (helpers in `fixtures/`, the CSS stub for Jest) is in `app/src/test`. The entry point `app/src/game.ts` and its test stay at the top of `app/src`. The build leaves the tests and fixtures out of `dist/`.
- A component's styles are in its own folder (e.g. `app/src/hud/hud.css`), imported by its code (`import './hud.css';`), so Vite bundles them. Page-wide rules and the size variables stay in `app/resources/styles/style.css`, colours only in `theme.css`. Text sizes are the classes `.text-tiny`, `.text-small`, `.text-normal` and `.heading` in `style.css`, put on elements by their class names; no other rule sets a font size. Jest maps CSS imports to `app/src/test/style-stub.ts` and SVG imports to `app/src/test/image-stub.ts`, turns a WAV import into its file name (`jest-file-name-transform.ts`), and `vite/client` in the `types` of `tsconfig.json` lets `tsc` accept them.
- Benchmark: `pnpm bench` (Node and headless Chromium), `pnpm bench:node`, `pnpm bench:browser`, and `pnpm bench:compare [ref]` (default `main`) to compare the working tree with a ref; the README's Benchmarking section says what they measure. Run `pnpm bench:compare` before and after a change that claims to make the game faster or that may cost more.
  The benchmark lives in `bench/`, outside `app/src`: the Node part is Jest files (`*.bench.ts`, run by `jest.bench.config.ts`) that drive a `Game` from `createGame`; the browser part is scripts Node runs directly (`bench/browser/`) that build the game with `bench/browser/vite.bench.config.ts` and play it with `playwright-core` in the system's Chromium. The scenarios are in `bench/scenarios.json`. Results and builds go to `bench/.results` and `bench/.dist`, which git ignores.
  Each side of a comparison runs its own `bench/`; when a change touches `bench/`, the compare command warns that the two sides are measured by different code.
- Everything is TypeScript, also the files Node, Vite and Jest load themselves (`vite.config.ts`, `git-state.ts`, `jest.config.ts`, `jest-environment.ts`, `jest-file-name-transform.ts`, the bench scripts). Node runs `.ts` files directly by stripping the types, so a file Node loads names the files it imports with their ending (`'./table.ts'`), and uses only TypeScript that is just type annotations (no `enum`). `tsconfig.json` type checks `app/src`; `tsconfig.node.json` type checks those files with Node's types, and `pnpm typecheck` runs both. Jest loads its config and environment the same way, so they need no ts-node.
- TypeScript stays on 6.x: ts-jest does not support TypeScript 7 yet.

## Worktrees

- Do every task in a git worktree of its own, never in the main checkout (`/workspace/freefall`): several agents work in this repository at the same time, and the main checkout stays on `main`, untouched.
- Make it with `git worktree add .worktrees/<branch> -b <branch> origin/main` (after `git fetch`), run `pnpm install` in it, and work, test, commit and push from there.
- Never change, commit or delete another agent's worktree. `.worktrees/` is in `.gitignore`, so no worktree ends up in a commit.

## Releases

- Every merge into `main` is released by `.github/workflows/release.yml`: it builds, pushes the tag `v<n>`, one more than the highest `v<n>` tag, and makes a GitHub release `v<n>` with `dist/` zipped as `freefall-v<n>.zip`. It commits nothing.
- The About screen shows the build: `Build <n>` when HEAD has the tag `v<n>` (the release tags the commit on the runner before it builds, and pushes the tag after the build passed), otherwise the branch and the last `v<n>`, e.g. `Build update-about-screen (based on v34)`. `git-state.ts` reads them from git and `vite.config.ts` hands them to the code as `__FREEFALL_GIT__`; Jest sets a fixed one in `jest.config.ts`.
- The git tags hold the release version. `version` in package.json is not the release version: never change it to match a release.
- Never push `v*` tags yourself.
- Never push to `main` directly: work on a branch and open a pull request into `main`.
