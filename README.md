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

Steer the falling ball with the left and right arrow keys. It speeds up while a key is held and slides briefly to a stop after it is let go. On a phone or tablet (a device whose main pointer is a finger), two buttons in the bottom corners of the screen do the same while held. When both arrow keys or both buttons are held, the last one pressed steers, and letting go of one sends the ball the way of the one still held. A darker band on the ball turns as it goes, so it rolls the way it moves, faster the faster it moves sideways.

About one platform in ten is glass. Land on it hard, falling from high enough, and it shatters for 200 points: the ball falls through, a little slower. Fading copies of the ball trail behind it while it falls fast enough to shatter whole glass, so you can see when a landing would break it. Each hard landing on it takes some of its strength, more the faster the ball lands, and so does every moment the ball rests on it: it cracks, and once cracked it shatters from a softer landing than whole glass. Rest on it for 0.4 s in all and it breaks under the ball, for 50 points; leave it and it stays as cracked as it is. Its shards fly apart and fade, with a shattering sound.

About one platform in ten is sticky, covered in green goo. The ball lands on it with a squelch and does not bounce at all, and the goo holds it back: on it the ball rolls at no more than 40 % of its top speed, slowing down to that even with the arrow held, and its corners barely push the ball away.

About one platform in ten is slippery, covered in ice with icicles hanging from it. The ball lands on it with a scrape like a skate's and bounces less than off a plain platform, and the ice barely holds it: let go of the arrow at full speed and the ball slides on for about the platform's whole length, where a plain platform stops it almost at once. Steer the other way to stop sooner.

Now and then a platform carries a red heart: touch it with the ball for one more life, up to 5, and 500 points, shown as a rising `+500`, also when you have 5 lives already.

Just as often a platform carries a fireball, a small flame: touch it for 100 points and the ball bursts into flame for 2.5 seconds. A flaming red ball explodes every platform it touches, on its top, its side or its corner, with a boom: the platform flies apart in fiery chunks, gives 200 points, as many as glass shattered by a hard landing, and the ball falls on through it, its fall slowed by 80 %. A heart or another fireball the ball touches is still picked up, but an item on an exploded platform that the ball did not touch goes up with it. The bottom spikes still cost a life, and a lost life puts out the fire. A line in the middle of the HUD shows how much of the fire is left, and another fireball fills it up again. How long the fire burns and how much it slows the ball at each platform are `durationMs` and `explodeSlowdown` in `items.fireball`; the points for each exploded or shattered platform are `platformBreakScore`.

Just as often a platform carries a wormhole, a violet swirl: touch it for 100 points and it opens for 10 seconds, with a warbling swoop. The spikes at the top and the bottom slide back into the edges and cost no life, and a glowing violet line pulses at each edge in their place: now and then a spark is pulled down into the bottom line and shoots out of the top one, fading as it falls: a ball that falls out of the bottom comes back in from the top, with a whoosh. Nothing gets out through the top: the top line is solid from below, and the ball bounces back off it at half its speed, while every platform vanishes into it just before it would squeeze a ball resting on it against the line. A platform the wormhole takes, and its item, turn into a bright violet glow that rises on into the line and fades; a platform that comes in at the bottom while the wormhole is open comes out of such a glow. When the wormhole closes, the spikes ratchet out again with a metallic ring and are deadly at once, so keep clear of the edges near its end. A lost life does not close it. A second, violet line in the HUD shows how much of the wormhole is left, below the fire's orange one when both run; another wormhole fills it up again. How long it stays open is `durationMs` in `items.wormhole`, and the share of its speed the ball keeps when it bounces off the top line is `topBounce`.

How often platforms, hearts, fireballs and wormholes appear, the points each kind of item gives (`score` in `items`), the lives a game starts with and can reach, and how fast platforms rise, how strongly the ball falls and how it steers: its top sideways speed, how quickly it gets there how quickly the air slows it and how much of its steering no platform can take away (`motion`, in px/s and px/s²), how sticky or slippery each kind of platform is (`friction` in `spawning`), how much of its fall speed the ball bounces back with off each kind (`bounce` in `spawning`, 0 for the sticky one), the share of its top sideways speed the ball keeps on each kind (`topSpeedShare`), how hard each kind's corners push the ball away (`cornerKick`, in px/s), and how fast a landing breaks glass, how much it slows the ball and how long the ball can rest on whole glass before it breaks (`breakSpeed` in px/s, `breakSlowdown` and `crackMs` in `spawning.glass`), the points for a platform shattered by a hard landing or blown up by a burning ball (`platformBreakScore`) and for glass that breaks after cracking (`crackedBreakScore`) are set in `app/resources/config/game-config.json`.

Pause the game with Escape or, on a phone or tablet, with the Pause button between the two arrow buttons. The game also pauses by itself when the page goes to the background, for example on a tab switch or a locked screen, or when another window gets the focus. The pause screen dims the board and shows the score with Resume and Quit. Escape or Resume goes on with the game. Quit ends it and shows Game Over with the score.

About in the menu shows the build, the license, and Korimsoft and the contributors, each linked to their GitHub profile.

High Scores in the menu shows the ten best scores. Before anyone has played, the board holds made-up scores from 5000 down to 500 (`highScores` in `app/resources/config/game-config.json`). A game that ends above the lowest of them, also one ended with Quit, opens the board with an empty row at the new place: type a name of up to 10 letters, digits and spaces, and press Enter or OK. Names are shown in capitals, with dots from the name to the score. Escape keeps the score too, as `???` if no name was typed. The board is saved in the browser's local storage, so it stays after a reload; without storage it lasts until the page reloads.

The board is drawn as big as the screen allows, with a 16 px margin, and centred: on a phone or tablet above the buttons or, with the phone turned sideways, between them. Each art pixel covers a whole number of screen pixels, so the art stays sharp, unless that would leave the board less than 85% of the size that fits. Then the board fills the space anyway: it is drawn at the next whole multiple of its art and shrunk smoothly, so every art pixel looks the same size, its edges a little soft. The game itself stays 300 × 500 units, so the ball and the platforms move the same on every screen.

The board is drawn in 16-bit style pixel art, one art pixel for every unit, over a banded dark blue background with two layers of stars that drift upward slower than the platforms. The colours are all defined in `app/resources/styles/theme.css`.

## Testing

```
pnpm test
pnpm typecheck
pnpm lint
```

`pnpm lint` checks the code against Google's TypeScript style, with Oxlint and Prettier set up like Google's `gts`; `pnpm format` formats it.

The game and its tests are written in TypeScript; the game's tests are Jest tests next to the code they test (`app/src/ball/ball.test.ts` tests `app/src/ball/ball.ts`). The build bundles, with Vite, what `app/index.html` loads: `app/src/main.ts` with the code it imports, and the stylesheet. The `*.test.ts` files and `test/fixtures/fixtures.ts` are not part of the game's imports, so players never get them.

## Sound effects

The sound effects in `app/resources/sounds/` are made by code in `resource-generators/sfx/`, which, like the icons' code, is not part of the game: only the files it writes are. Each WAV file has its generator in `resource-generators/sfx/effects/` (`resource-generators/sfx/effects/goo.ts` makes `goo.wav`), built on the waveforms in `resource-generators/sfx/waveforms/` and the helpers in `resource-generators/sfx/utils/`. To change a sound, change its generator and write the files again:

```
pnpm generate-sfx            # every sound
pnpm generate-sfx bounce goo # only these
```

`pnpm test` fails when a WAV file is not what its generator makes, so a generator and its sound cannot drift apart. The generators' tests run with Node's own test runner (`pnpm test:sfx`, part of `pnpm test`).

## Icons

The browser tab shows the ball falling onto a platform, and a phone that adds the game to its home screen shows the F of the logo with the ball falling beside it: on Android through the web app manifest, on iOS as the touch icon. Both are pixel art, drawn by code in `resource-generators/icons/` with the game's own ball and platform and the colours of `theme.css`, and written by `pnpm generate-icons` into `app/public/` (`favicon.svg`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` and `manifest.webmanifest`), which Vite copies into `dist/` as they are. Everything that matters in the launcher icon stays within the middle 80 % circle, which every launcher keeps, whatever shape it cuts the icon to.

To change an icon, or after changing `theme.css`, write the files again:

```
pnpm generate-icons
```

`pnpm test` fails when a file in `app/public/` is not what the code draws (`pnpm test:icons`, with Node's own test runner). The code is not part of the game: only the files it writes are.

## Benchmarking

```
pnpm bench
pnpm bench:compare main
```

`pnpm bench` measures the game in two ways and prints a table (also saved in `bench/.results/latest.json`):

- In Node (`pnpm bench:node`, a few seconds): how long a game tick takes, and a tick together with drawing a frame, on a board full of platforms.
- In headless Chromium (`pnpm bench:browser`, about a minute): the built game is played by a bot that steers left and right in a fixed pattern and starts a new game whenever one ends. At the normal frame rate it records the CPU time and script time per second, the JS heap and the frames that took over 25 ms; with the frame rate unlimited, how many frames per second it draws. Chromium is looked for at `/usr/bin/chromium`; set `FREEFALL_CHROMIUM` to use another one, and `FREEFALL_BENCH_SECONDS` (default 15) for how long each pass plays.

Both play two scenarios from `bench/scenarios.json`: `normal`, the game's own `game-config.json`, and `busy`, with a platform every time there is room and many more hearts. The game rolls with a seeded random source, so every run makes the same platforms.

`pnpm bench:compare <ref>` (default `main`) checks the ref out in a temporary worktree, benchmarks it and the working tree in turns (`--rounds 3` by default; `--node-only` skips the browser) and prints both medians, the change and a verdict: `better`, `worse`, or `~ noise` when the difference is no larger than how much a side's own rounds differ. The numbers only mean something next to each other, from the same machine; it only works against commits that already have the benchmark.

## Memory-leak test

```
pnpm test:leak
```

Builds the `busy` scenario without minifying, so the classes keep their names, and plays 30 short games in headless Chromium (`FREEFALL_LEAK_GAMES` to change the number). Each game starts, steers for a few seconds, then is paused and quit, which ends it the same way as losing. After every game it forces a garbage collection, reads Chromium's counters (the JS heap in use, the event listeners, the DOM nodes) and takes a heap snapshot to count the live objects of each class.

It prints one line per game, then its checks, and fails when, after 3 warm-up games:

- the event listeners grow;
- the DOM nodes grow by more than 0.25 per game. A few more in all are no leak: the game draws each score text, such as `+200`, the first time it is shown and keeps its canvas, and that can be after the warm-up;
- any class of the game gains more than 0.25 objects per game, measured as the slope of a straight line through its counts (for example one more `Game` and `Ball` after every game). The last game stays in memory until the next one starts, so a class's count goes up and down with what that game held; a leak adds to it game after game. The failure names those classes, the game's own first. The browser's own classes (`Object`, `Array`, `SVGRectElement` …) are not checked: they come and go with what the browser caches and the screens that animate, and the DOM nodes check covers its elements;
- the heap grows by more than 50 KB per game (the slope of a straight line through the samples). This only catches large leaks: a whole finished game held on to costs about 3 KB.

The listener and DOM node counts compare the lowest of the first 3 games after warm-up with the lowest of the last 3, so a sample taken while a screen animates does not count. It takes about a minute and a half, uses the same Chromium as the benchmark (`FREEFALL_CHROMIUM`) and does not run in CI.

## Releasing

Every pull request merged into `main` is a release. The Release workflow builds the game, tags the merge commit `v<n>`, one more than the highest `v<n>` tag so far, and makes a GitHub release `v<n>` with the built game as `freefall-v<n>.zip`. Nothing is committed back to `main`, so the git tags hold the real version and `version` in `package.json` stays `1.0.0`. The About screen of a release says `Build <n>`; any other build names its branch and the release it is based on, such as `Build update-about-screen (based on v34)`. Do not push `v*` tags by hand.

Direct pushes to `main` are forbidden: every change goes through a pull request.

### Third-party notices

The game ships the code or files of the packages in `dependencies` of `package.json` (lit-html and the Press Start 2P font), and their licenses ask for their notices to come with it. The build makes them from `node_modules`: `third-party-notices.ts` collects every package in `dependencies` and their own dependencies (leaving out `@types/*`), with each one's license file. `pnpm build` writes them to `dist/THIRD-PARTY-NOTICES.txt`, so the release zip carries them, and the About screen's Licenses button shows the same texts in the game, which an app store build needs because its players cannot open the file. A package the game ships belongs in `dependencies`, not `devDependencies`, or its notice is missing. A package without a license file stops the build.
