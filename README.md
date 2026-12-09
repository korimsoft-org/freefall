<h1 align="center"><img src="app/resources/images/logo.svg" alt="freefall" width="372"></h1>

A casual arcade game inspired by the 16-bit era.
Let the ball fall through an onslaught of obstacles.
Don't let it hit the bottom, and don't let it be carried away!

## Running

```
pnpm install
pnpm start
```

`pnpm start` builds the game into `dist/` and serves it at http://localhost:8080. To only build, run `pnpm build`.

While working on the game, run `pnpm dev` instead: it serves the game at http://localhost:5173 and updates the page every time you save a file.

## Playing

When the game loads, its logo rolls down a black screen to one third of its height, and then the whole screen fades into the menu, about three seconds in all.

The menu works with the keyboard too: Start is selected whenever the menu appears, the up and down arrow keys or Tab move between Start, High Scores, Settings and About, and Enter or Space presses the selected button.

Steer the falling ball with the left and right arrow keys. It speeds up while a key is held and slides briefly to a stop after it is let go. On a phone or tablet (a device whose main pointer is a finger), two buttons in the bottom corners of the screen do the same while held. When both are held, lifting one sends the ball the way of the one still held.

About one platform in ten is glass. Land on it hard, falling from high enough, and it shatters for 200 points: the ball falls through, a little slower. Fading copies of the ball trail behind it while it falls fast enough to shatter whole glass, so you can see when a landing would break it. Each hard landing on it takes some of its strength, more the faster the ball lands, and so does every moment the ball rests on it: it cracks, and once cracked it shatters from a softer landing than whole glass. Rest on it for 0.4 s in all and it breaks under the ball, for 50 points; leave it and it stays as cracked as it is. Its shards fly apart and fade, with a shattering sound.

About one platform in ten is sticky, covered in green goo. The ball lands on it with a squelch and does not bounce at all, and the goo holds it back: on it the ball rolls at no more than 40 % of its top speed, slowing down to that even with the arrow held, and its corners barely push the ball away.

Now and then a platform carries a red heart: touch it with the ball for one more life, up to 5, and 500 points, shown as a rising `+500`, also when you have 5 lives already.

Just as often a platform carries a fireball, a small flame: touch it for 100 points and the ball bursts into flame for 2.5 seconds. A flaming red ball explodes every platform it touches, on its top, its side or its corner, with a boom: the platform flies apart in fiery chunks, gives 200 points, as many as glass shattered by a hard landing, and the ball falls on through it, its fall slowed by 80 %. A heart or another fireball the ball touches is still picked up, but an item on an exploded platform that the ball did not touch goes up with it. The bottom spikes still cost a life, and a lost life puts out the fire. A line in the middle of the HUD shows how much of the fire is left, and another fireball fills it up again. How long the fire burns and how much it slows the ball at each platform are `durationMs` and `explodeSlowdown` in `items.fireball`; the points for each exploded or shattered platform are `platformBreakScore`.

How often platforms, hearts and fireballs appear, the points each kind of item gives (`score` in `items`), the lives a game starts with and can reach, and how fast platforms rise, how strongly the ball falls and how it steers: its top sideways speed, how quickly it gets there how quickly the air slows it and how much of its steering no platform can take away (`motion`, in px/s and px/s²), how sticky or slippery each kind of platform is (`friction` in `spawning`), how much of its fall speed the ball bounces back with off each kind (`bounce` in `spawning`, 0 for the sticky one), the share of its top sideways speed the ball keeps on each kind (`topSpeedShare`), how hard each kind's corners push the ball away (`cornerKick`, in px/s), and how fast a landing breaks glass, how much it slows the ball and how long the ball can rest on whole glass before it breaks (`breakSpeed` in px/s, `breakSlowdown` and `crackMs` in `spawning.glass`), the points for a platform shattered by a hard landing or blown up by a burning ball (`platformBreakScore`) and for glass that breaks after cracking (`crackedBreakScore`) are set in `app/resources/config/game-config.json`.

Pause the game with Escape or, on a phone or tablet, with the Pause button between the two arrow buttons. The game also pauses by itself when the page goes to the background, for example on a tab switch or a locked screen. The pause screen dims the board and shows the score with Resume and Quit. Escape or Resume goes on with the game. Quit ends it and shows Game Over with the score.

High Scores in the menu shows the ten best scores. Before anyone has played, the board holds made-up scores from 5000 down to 500 (`highScores` in `app/resources/config/game-config.json`). A game that ends above the lowest of them, also one ended with Quit, opens the board with an empty row at the new place: type a name of up to 10 letters, digits and spaces, and press Enter or OK. Names are shown in capitals, with dots from the name to the score. Escape keeps the score too, as `???` if no name was typed. The board is saved in the browser's local storage, so it stays after a reload; without storage it lasts until the page reloads.

The board is drawn as big as the screen allows, with a 16 px margin, and centred: on a phone or tablet above the buttons or, with the phone turned sideways, between them. Each art pixel covers a whole number of screen pixels, so the art stays sharp, unless that would leave the board less than 85% of the size that fits. Then the board fills the space anyway: it is drawn at the next whole multiple of its art and shrunk smoothly, so every art pixel looks the same size, its edges a little soft. The game itself stays 300 × 500 units, so the ball and the platforms move the same on every screen.

The board is drawn in 16-bit style pixel art, one art pixel for every unit, over a banded dark blue background with two layers of stars that drift upward slower than the platforms. The colours are all defined in `app/resources/styles/theme.css`.

## Testing

```
pnpm test
pnpm typecheck
pnpm lint
```

`pnpm lint` checks the code against Google's TypeScript style, with ESLint and Prettier set up like Google's `gts`; `pnpm format` formats it.

The game and its tests are written in TypeScript; the tests are Jest tests next to the code they test (`app/src/ball/ball.test.ts` tests `app/src/ball/ball.ts`). The tests of the scripts Node runs (`pictures/`, `browser-game/`) are a second Jest project, type checked like those scripts. The build bundles, with Vite, what `app/index.html` loads: `app/src/main.ts` with the code it imports, and the stylesheet. The `*.test.ts` files and `test/fixtures/fixtures.ts` are not part of the game's imports, so players never get them.

## Benchmarking

```
pnpm bench
pnpm bench:compare main
```

`pnpm bench` measures the game in two ways and prints a table (also saved in `bench/.results/latest.json`):

- In Node (`pnpm bench:node`, a few seconds): how long a game tick takes, and a tick together with drawing a frame, on a board full of platforms.
- In headless Chromium (`pnpm bench:browser`, about a minute): the built game is played by a bot that steers left and right in a fixed pattern and starts a new game whenever one ends. At the normal frame rate it records the CPU time and script time per second, the JS heap and the frames that took over 25 ms; with the frame rate unlimited, how many frames per second it draws. Chromium is looked for at `/usr/bin/chromium`; set `FREEFALL_CHROMIUM` to use another one, and `FREEFALL_BENCH_SECONDS` (default 15) for how long each pass plays.

Both play two scenarios from `bench/scenarios.json`: `normal`, the game's own `game-config.json`, and `busy`, with a platform every time there is room and many more hearts. Math.random is seeded, so every run makes the same platforms.

`pnpm bench:compare <ref>` (default `main`) checks the ref out in a temporary worktree, benchmarks it and the working tree in turns (`--rounds 3` by default; `--node-only` skips the browser) and prints both medians, the change and a verdict: `better`, `worse`, or `~ noise` when the difference is no larger than how much a side's own rounds differ. The numbers only mean something next to each other, from the same machine; it only works against commits that already have the benchmark.

## Memory-leak test

```
pnpm test:leak
```

Builds the `busy` scenario without minifying, so the classes keep their names, and plays 30 short games in headless Chromium (`FREEFALL_LEAK_GAMES` to change the number). Each game starts, steers for a few seconds, then is paused and quit, which ends it the same way as losing. After every game it forces a garbage collection, reads Chromium's counters (the JS heap in use, the event listeners, the DOM nodes) and takes a heap snapshot to count the live objects of each class.

It prints one line per game, then its checks, and fails when, after 3 warm-up games:

- the event listeners or the DOM nodes grow;
- any class of the game gains more than 0.25 objects per game, measured as the slope of a straight line through its counts (for example one more `Game` and `Ball` after every game). The last game stays in memory until the next one starts, so a class's count goes up and down with what that game held; a leak adds to it game after game. The failure names those classes, the game's own first. The browser's own classes (`Object`, `Array`, `SVGRectElement` …) are not checked: they come and go with what the browser caches and the screens that animate, and the DOM nodes check covers its elements;
- the heap grows by more than 50 KB per game (the slope of a straight line through the samples). This only catches large leaks: a whole finished game held on to costs about 3 KB.

The listener and DOM node counts compare the lowest of the first 3 games after warm-up with the lowest of the last 3, so a sample taken while a screen animates does not count. It takes about a minute and a half, uses the same Chromium as the benchmark (`FREEFALL_CHROMIUM`) and does not run in CI.

## Pictures

```
pnpm shot --topic glass --set spawning.glass.chance=0.5 --steer
pnpm sprite glassPlatform --topic glass
```

These two commands are the way to show how a change looks: no one-off preview script or test. The pictures go to `/shared/freefall/<topic>/`; the topic is a kebab-case name, such as the branch name. Set `FREEFALL_PICTURES` to save them under another folder than `/shared/freefall`.

`pnpm shot --topic <topic>` builds the game, plays it in headless Chromium and saves screenshots of the page as `game-1.png`, `game-2.png` … It prints their paths. Its options:

- `--frames <n>` (default 4) pictures, `--every <seconds>` (default 1.5) of game time apart, the first that long after Start. A picture is taken whatever the game shows, game over too; the game is not started again.
- `--before-start` also saves `<name>-menu.png` before Start is clicked.
- `--set <path>=<value>`, as often as needed, builds the game with a value of `app/resources/config/game-config.json` changed, at any depth: `--set spawning.basic.items.fireball=0.4`, `--set highScores.0.name='"ZAP"'`. The value is JSON, so a string is written in quotes, and it must have the type of the value it replaces. The file itself is not changed.
- `--steer` steers the ball with the benchmark's pattern (left, right, none, 800 ms each); without it the ball is not steered.
- `--seed <n>` plays another game. Math.random is seeded and the page's clock runs only when the command moves it on, so the same options give the same pictures, byte for byte, however busy the machine is.
- `--name <prefix>` names the pictures `<prefix>-1.png` … (default `game`); a run replaces only the pictures of its own name, so several variants can share a topic.
- `--preview <name>` also shows that build at `http://localhost:1337/<name>/` with `gibbonbox-preview`, for playing the changed game. Each preview name keeps its own build in `pictures/.dist/preview/<name>`, so a later run does not change it; take it away with `gibbonbox-preview remove <name>`.

`pnpm sprite <name> --topic <topic>` saves one sprite of `createSprites` (`app/src/renderer/sprites.ts`), drawn with the colours of `theme.css`, as `<name>.png`, enlarged ×8 with hard pixel edges (`--scale <n>`) on the board's background. A sprite with several images shows them all in a row, such as the glass platform's crack stages; the sprites as big as the board (`backdrop`, `starLayers`) are drawn ×1 by default. `floatingText` draws `--text <text>` (default `+500`). A wrong name prints the list of sprites.

Both use the benchmark's Chromium (`FREEFALL_CHROMIUM`) and leave no file behind but the pictures and the builds in `pictures/.dist/`, which git ignores. They never run in the tests or in CI.

## Releasing

Every pull request merged into `main` is a release. The Release workflow builds the game, tags the merge commit `v<n>`, one more than the highest `v<n>` tag so far, and makes a GitHub release `v<n>` with the built game as `freefall-v<n>.zip`. Nothing is committed back to `main`, so the git tags hold the real version and `version` in `package.json` stays `1.0.0`. The About screen of a release says `Build <n>`; any other build names its branch and the release it is based on, such as `Build update-about-screen (based on v34)`. Do not push `v*` tags by hand.

Direct pushes to `main` are forbidden: every change goes through a pull request.

### Third-party notices

The game ships the code or files of the packages in `dependencies` of `package.json` (lit-html and the Press Start 2P font), and their licenses ask for their notices to come with it. The build makes them from `node_modules`: `third-party-notices.ts` collects every package in `dependencies` and their own dependencies (leaving out `@types/*`), with each one's license file. `pnpm build` writes them to `dist/THIRD-PARTY-NOTICES.txt`, so the release zip carries them, and the About screen's Licenses button shows the same texts in the game, which an app store build needs because its players cannot open the file. A package the game ships belongs in `dependencies`, not `devDependencies`, or its notice is missing. A package without a license file stops the build.
