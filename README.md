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

The menu works with the keyboard too: Start is selected whenever the menu appears, the up and down arrow keys or Tab move between Start and About, and Enter or Space presses the selected button.

Steer the falling ball with the left and right arrow keys. On a phone or tablet (a device whose main pointer is a finger), two buttons in the bottom corners of the screen do the same while held. When both are held, lifting one sends the ball the way of the one still held.

Now and then a platform carries a red heart: touch it with the ball for one more life, up to 5. How often platforms and hearts appear, and the lives a game starts with and can reach, are set in `app/resources/config/game-config.json`.

Pause the game with Escape or, on a phone or tablet, with the Pause button between the two arrow buttons. The game also pauses by itself when the page goes to the background, for example on a tab switch or a locked screen. The pause screen dims the board and shows the score with Resume and Quit. Escape or Resume goes on with the game. Quit ends it and shows Game Over with the score.

The board is drawn as big as the screen allows, with a 16 px margin, and centred: on a phone or tablet above the buttons or, with the phone turned sideways, between them. Each art pixel covers a whole number of screen pixels, so the art stays sharp, unless that would leave the board less than 85% of the size that fits. Then the board fills the space anyway: it is drawn at the next whole multiple of its art and shrunk smoothly, so every art pixel looks the same size, its edges a little soft. The game itself stays 300 × 500 units, so the ball and the platforms move the same on every screen.

The board is drawn in 16-bit style pixel art, one art pixel for every unit, over a banded dark blue background with two layers of stars that drift upward slower than the platforms. The colours are all defined in `app/resources/styles/theme.css`.

## Testing

```
pnpm test
pnpm typecheck
```

The game and its tests are written in TypeScript; the tests are Jest tests next to the code they test (`app/src/ball/ball.test.ts` tests `app/src/ball/ball.ts`). The build bundles, with Vite, what `app/index.html` loads: `app/src/game.ts` with the code it imports, and the stylesheet. The `*.test.ts` files and `test/fixtures/fixtures.ts` are not part of the game's imports, so players never get them.

## Releasing

Every pull request merged into `main` is a release. The Release workflow builds the game, tags the merge commit `v<n>`, one more than the highest `v<n>` tag so far, and makes a GitHub release `v<n>` with the built game as `freefall-v<n>.zip`. Nothing is committed back to `main`, so the git tags hold the real version and `version` in `package.json` stays `1.0.0`. The About screen of a release says `Build <n>`; any other build names its branch and the release it is based on, such as `Build update-about-screen (based on v34)`. Do not push `v*` tags by hand.

Direct pushes to `main` are forbidden: every change goes through a pull request.
