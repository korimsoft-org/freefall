import {within} from '@testing-library/dom';
import {
  givenRandomNumbers,
  givenTheme,
  pixelAt,
  pixelsOf,
  aMotion,
} from './test/fixtures/fixtures';
import {givenLayout} from './test/fixtures/layout';
import {ballPixels} from './ball/ball-pixels';
import type {Theme} from './theme/theme';
import {GAME_CONFIG, type GameConfig} from './game/game-config';
import {TEST_CONFIG} from './test/fixtures/game-config';
import type {HighScore} from './high-scores/high-score';
import {aPoint} from 'korimsoft-korimath';
import type {Point} from 'korimsoft-korimath';
import {HIGH_SCORES_STORAGE_KEY} from './high-scores/high-score-store';
import {HUD_ROLL_MS, LIFE_BLINK_MS} from './hud/hud';
import {WELCOME_TOTAL_MS} from './welcome/welcome';
import {ZOOM_SCREEN_MS} from './zoom-screen/zoom-screen';
import {CURSOR_HIDDEN_CLASS} from './mouse-cursor/mouse-cursor';
import {
  type FakeAudioContext,
  givenWebAudio,
  soundsLoaded,
} from './test/fixtures/audio';
import {
  NO_GLASS,
  NO_ICE,
  NO_STICKY,
  givenOnlyBasicPlatforms,
} from './test/fixtures/platforms';

const BOARD_ART_HEIGHT = 500;
const SCREEN_1024_BY_600 = {width: 1024, height: 600, pixelRatio: 1};
const TICKS_TO_WAIT_AT_MOST = 1000;

const KEY_LEFT = 'ArrowLeft';
const KEY_UP = 'ArrowUp';
const KEY_RIGHT = 'ArrowRight';
const GAME_TICK_MS = 20;
const PLATFORM_TICK_MS = 200;
const FOUR_TICKS_MS = 4 * GAME_TICK_MS;
// The first random number of each platform tick is the chance roll: 0.99 is
// never below 0.5, so no platform ever appears.
const NO_PLATFORMS = [0.99];
// The game puts the ball, radius 10, at the middle of the board (300 / 2) and
// three radii down, so it starts at (150, 30) and touches the bottom spikes,
// 8 px tall on the 500 px board, below y = 482. From rest it falls 0.1·n(n+1)/2 px
// in n ticks: 446.5 px after 94 ticks (y = 476.5), 456 px after 95 (past 482).
const TICKS_TO_FALL_TO_THE_BOTTOM = 95;
const ONE_FALL_TO_THE_BOTTOM_MS = TICKS_TO_FALL_TO_THE_BOTTOM * GAME_TICK_MS;
// A platform 10 px tall is made at y = 500 and rises 3 px per tick: after 170
// ticks it is at 500 − 3 · 170 = −10, wholly over the top.
const TICKS_FOR_A_PLATFORM_TO_RISE_OVER_THE_TOP = 170;

type GamePage = {
  theme: Theme;
  canvas: HTMLCanvasElement;
  startButton: HTMLButtonElement;
  menu: HTMLElement;
  gameOverMessage: HTMLElement;
  finalScore: () => string;
  lives: () => string;
  score: () => string;
  // Where the ball's centre and the platforms' top left corners are on the board, in board units.
  drawnBall: () => Point;
  drawnPlatforms: () => Point[];
  // The art-pixel rows the far and the near star layers are drawn at.
  drawnStars: () => {far: number; near: number};
  canvasesMade: () => number;
};

// The ball is found by the first pixel of its highlight, which nothing else on the board has.
function ballOn(board: string[][], theme: Theme): Point {
  const firstHighlight = (pixels: (string | null)[][]) => {
    const y = pixels.findIndex(row => row.includes(theme.ball.highlight));
    return aPoint(pixels[y]?.indexOf(theme.ball.highlight) ?? NaN, y);
  };
  const inSprite = firstHighlight(ballPixels(20, theme.ball));
  const onBoard = firstHighlight(board);
  // the sprite's corner is one radius up and left of the ball's centre
  return aPoint(onBoard.x - inSprite.x + 10, onBoard.y - inSprite.y + 10);
}

// A platform's top left corner is lit, and so are the pixels right of it and below it, but not the ones left of it and above it.
function platformsOn(board: string[][], theme: Theme): Point[] {
  const lit = (x: number, y: number) => board[y]?.[x] === theme.platform.top;
  return board.flatMap((row, y) =>
    row.flatMap((_, x) =>
      lit(x, y) && !lit(x - 1, y) && !lit(x, y - 1) ? [aPoint(x, y)] : [],
    ),
  );
}

// The row a star layer is drawn at, from 0 up to 499 art pixels above the board's top, with its copy below it:
// the one at which the most of the layer's stars of a colour only it has show on the board.
function layerRowOn(
  board: string[][],
  layer: HTMLCanvasElement,
  color: string,
): number {
  const stars = pixelsOf(layer).flatMap((row, y) =>
    row.flatMap((c, x) => (c === color ? [aPoint(x, y)] : [])),
  );
  const shown = (row: number) =>
    stars.filter(
      ({x, y}) =>
        board[y + row]?.[x] === color ||
        board[y + row + BOARD_ART_HEIGHT]?.[x] === color,
    ).length;
  const rows = Array.from({length: BOARD_ART_HEIGHT}, (_, i) => -i);
  return rows.reduce((best, row) => (shown(row) > shown(best) ? row : best));
}

function elementById<T extends HTMLElement>(id: string, type: new () => T): T {
  const element = document.getElementById(id);
  if (!(element instanceof type)) {
    throw new Error(`The page has no ${type.name} with id "${id}"`);
  }
  return element;
}

type PageInputs = {
  screen: {width: number; height: number; pixelRatio: number};
  randomNumbers: number[];
  config?: GameConfig;
};

// Skipped with Escape, as a player would, so the menu's buttons are there.
async function givenTheGamePage(page: PageInputs): Promise<GamePage> {
  const gamePage = await givenTheGamePageWelcoming(page);
  pressOnThePage('Escape');
  return gamePage;
}

// main.ts sets itself up on the page as soon as it is imported, so every test
// imports a fresh copy into a fresh page.
async function givenTheGamePageWelcoming(page: PageInputs): Promise<GamePage> {
  // lit-html remembers what it rendered into a container, so a cleared body would not be rendered again.
  document.body = document.createElement('body');
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    value: page.screen.width,
  });
  Object.defineProperty(window, 'innerHeight', {
    configurable: true,
    value: page.screen.height,
  });
  Object.defineProperty(window, 'devicePixelRatio', {
    configurable: true,
    value: page.screen.pixelRatio,
  });
  const theme = givenTheme();
  givenLayout();
  const createElement = jest.spyOn(document, 'createElement');
  await jest.isolateModulesAsync(async () => {
    // Always, because a mock from an earlier test would otherwise stay in place.
    jest.doMock('./game/game-config', () => ({
      GAME_CONFIG: page.config ?? TEST_CONFIG,
    }));
    await import('./main');
  });
  // Given only after the import, because lit-html draws a random number of its own when it loads.
  givenRandomNumbers(...page.randomNumbers);

  const canvas = elementById('canvas', HTMLCanvasElement);
  const menu = elementById('menu', HTMLElement);
  const hud = elementById('hud', HTMLElement);
  // The Game Over message is hidden at first, and getByRole skips hidden elements.
  const gameOverMessage = within(menu).getByText('Game Over')
    .parentElement as HTMLElement;

  const madeCanvases = () =>
    createElement.mock.results
      .filter((_, i) => createElement.mock.calls[i][0] === 'canvas')
      .map(result => result.value as HTMLCanvasElement);
  // The star layers are the board-sized canvases the game made for itself; the far one is made first.
  const starLayers = () =>
    madeCanvases()
      .filter(made => made.height === BOARD_ART_HEIGHT)
      .slice(1, 3);

  return {
    theme,
    canvas,
    // Taken while the welcome may still hide it, which getByRole would refuse.
    startButton: within(menu).getByRole('button', {
      name: 'Start',
      hidden: true,
    }),
    menu,
    gameOverMessage,
    finalScore: () =>
      within(gameOverMessage)
        .getByText(/Score:/)
        .textContent?.replace('Score: ', '') ?? '',
    lives: () => String(hud.querySelectorAll('.life:not(.life-lost)').length),
    score: () => hud.querySelector('.score-counter')?.textContent ?? '',
    drawnBall: () => ballOn(pixelsOf(canvas), theme),
    drawnPlatforms: () => platformsOn(pixelsOf(canvas), theme),
    drawnStars: () => {
      const board = pixelsOf(canvas);
      const [far, near] = starLayers();
      return {
        far: layerRowOn(board, far, theme.star.far),
        near: layerRowOn(board, near, theme.star.bright),
      };
    },
    canvasesMade: () => madeCanvases().length,
  };
}

function press(key: string, {repeat} = {repeat: false}): void {
  window.dispatchEvent(new KeyboardEvent('keydown', {key, repeat}));
}

function pressOnThePage(key: string): void {
  document.dispatchEvent(new KeyboardEvent('keydown', {key, cancelable: true}));
}

function pressOn(element: HTMLElement, key: string): void {
  element.dispatchEvent(
    new KeyboardEvent('keydown', {key, bubbles: true, cancelable: true}),
  );
}

function release(key: string): void {
  window.dispatchEvent(new KeyboardEvent('keyup', {key}));
}

function touchButton(name: 'Left' | 'Right'): HTMLElement {
  return within(elementById('controls', HTMLElement)).getByRole('button', {
    name,
  });
}

function hold(name: 'Left' | 'Right', pointerId = 1): void {
  touchButton(name).dispatchEvent(
    new PointerEvent('pointerdown', {
      bubbles: true,
      cancelable: true,
      pointerId,
    }),
  );
}

function lift(name: 'Left' | 'Right', pointerId = 1): void {
  touchButton(name).dispatchEvent(
    new PointerEvent('pointerup', {bubbles: true, cancelable: true, pointerId}),
  );
}

// One animation frame per game tick, so every frame shows the game right on a tick, as the tests expect;
// the tests of the frame loop itself change the frame length.
let frameMs: number = GAME_TICK_MS;

function nextFrame(): void {
  jest.advanceTimersByTime(frameMs);
}

beforeEach(() => {
  localStorage.clear();
  jest.useFakeTimers();
  frameMs = GAME_TICK_MS;
  jest
    .spyOn(window, 'requestAnimationFrame')
    .mockImplementation(callback =>
      window.setTimeout(() => callback(performance.now()), frameMs),
    );
  jest.spyOn(console, 'debug').mockImplementation(() => {});
});

afterEach(() => {
  jest.clearAllTimers();
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('game page before the start', () => {
  it('keeps whole device pixels on a 1024 × 600 screen, where 568 / 520 = 1.092 would fit: 1 for an art pixel, and one canvas pixel per art pixel, sharp', async () => {
    const {canvas} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });

    expect(
      document.documentElement.style.getPropertyValue('--board-scale'),
    ).toBe('1');
    expect(
      document.documentElement.style.getPropertyValue('--art-rendering'),
    ).toBe('pixelated');
    expect([canvas.width, canvas.height]).toEqual([300, 500]);
  });

  it('fills a 1024 × 768 screen, where 736 / 520 = 1.415 fits and 1 would waste too much, with 2 canvas pixels per art pixel, shrunk smoothly', async () => {
    const {canvas} = await givenTheGamePage({
      screen: {width: 1024, height: 768, pixelRatio: 1},
      randomNumbers: NO_PLATFORMS,
    });

    expect(
      Number(document.documentElement.style.getPropertyValue('--board-scale')),
    ).toBeCloseTo(736 / 520);
    expect(
      document.documentElement.style.getPropertyValue('--art-rendering'),
    ).toBe('auto');
    expect([canvas.width, canvas.height]).toEqual([600, 1000]);
  });

  it('leaves the board out of the Tab order, so Tab goes from Start to Settings', async () => {
    const {canvas} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });

    expect(canvas.tabIndex).toBe(-1);
  });

  it("paints the page's backdrop behind the board", async () => {
    const {theme} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    const backdrop = elementById('backdrop', HTMLCanvasElement);

    expect(parseFloat(backdrop.style.width)).toBeGreaterThanOrEqual(1024);
    expect(
      pixelAt(backdrop, aPoint(backdrop.width - 1, backdrop.height - 1)),
    ).toBe(theme.backgroundBands[0]);
  });

  it('shows the menu over the board, without the Game Over message', async () => {
    const {menu, gameOverMessage} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });

    expect(menu.hidden).toBe(false);
    expect(gameOverMessage.hidden).toBe(true);
  });

  it('shows the mouse cursor', async () => {
    await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });

    expect(document.body.classList.contains(CURSOR_HIDDEN_CLASS)).toBe(false);
  });

  it('lets the logo fall through the board over the dimmed menu and then slides the buttons in', async () => {
    const {menu} = await givenTheGamePageWelcoming({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    const welcome = elementById('welcome', HTMLElement);

    expect(welcome.parentElement).toBe(elementById('board', HTMLElement));
    expect(
      within(welcome).queryByRole('img', {name: 'Freefall'}),
    ).not.toBeNull();
    expect(menu.hidden).toBe(false);
    expect(within(menu).queryByRole('button', {name: 'Start'})).toBeNull();

    jest.advanceTimersByTime(WELCOME_TOTAL_MS);

    expect(welcome.hidden).toBe(true);
    expect(within(menu).queryByRole('button', {name: 'Start'})).not.toBeNull();
    expect(menu.classList.contains('sliding-in')).toBe(true);
    expect(document.activeElement).toBe(
      within(menu).getByRole('button', {name: 'Start'}),
    );
  });

  it.each(['touch', 'mouse'])(
    'shows the menu buttons at once on a %s pointer down on the board during the welcome',
    async pointerType => {
      const {menu} = await givenTheGamePageWelcoming({
        screen: SCREEN_1024_BY_600,
        randomNumbers: NO_PLATFORMS,
      });

      elementById('board', HTMLElement).dispatchEvent(
        new PointerEvent('pointerdown', {pointerType, bubbles: true}),
      );

      expect(elementById('welcome', HTMLElement).hidden).toBe(true);
      expect(
        within(menu).queryByRole('button', {name: 'Start'}),
      ).not.toBeNull();
      expect(menu.classList.contains('sliding-in')).toBe(false);
    },
  );

  it.each([' ', 'Escape'])(
    'shows the menu buttons at once when %j is pressed during the welcome',
    async key => {
      const {menu} = await givenTheGamePageWelcoming({
        screen: SCREEN_1024_BY_600,
        randomNumbers: NO_PLATFORMS,
      });
      const welcome = elementById('welcome', HTMLElement);

      pressOnThePage(key);

      expect(welcome.hidden).toBe(true);
      expect(document.activeElement).toBe(
        within(menu).getByRole('button', {name: 'Start'}),
      );
      expect(menu.classList.contains('sliding-in')).toBe(false);
    },
  );

  it('draws the stars behind the menu, scrolling them as in a game, and runs no game', async () => {
    const {drawnStars, drawnBall, drawnPlatforms, score} =
      await givenTheGamePage({
        screen: SCREEN_1024_BY_600,
        randomNumbers: NO_PLATFORMS,
      });
    jest.advanceTimersByTime(FOUR_TICKS_MS);
    const before = drawnStars();

    jest.advanceTimersByTime(10 * FOUR_TICKS_MS);

    // 40 game ticks: 40 · 0.6 = 24 units and 40 · 1.35 = 54 units
    expect(drawnStars().far - before.far).toBe(-24);
    expect(drawnStars().near - before.near).toBe(-54);
    // no pixel of the ball's highlight anywhere on the board
    expect(drawnBall().x).toBeNaN();
    expect(drawnPlatforms()).toEqual([]);
    expect(elementById('hud', HTMLElement).hidden).toBe(true);
    expect(score()).toBe('');
  });
});

describe('the about screen', () => {
  it('opens over the board from About and closes with Back, leaving the menu', async () => {
    const {menu} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    const about = elementById('about', HTMLElement);

    within(menu).getByRole('button', {name: 'About'}).click();

    expect(about.hidden).toBe(false);
    expect(
      within(about).queryByText('Created by Korimsoft in 2019–2026'),
    ).not.toBeNull();

    within(about).getByRole('button', {name: 'Back'}).click();
    jest.advanceTimersByTime(ZOOM_SCREEN_MS);

    expect(about.hidden).toBe(true);
    expect(menu.hidden).toBe(false);
    expect(within(menu).queryByRole('button', {name: 'Start'})).not.toBeNull();
  });
});

describe('the licenses screen', () => {
  it('opens over the about screen from Licenses and closes with Back, leaving the about screen', async () => {
    const {menu} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    const about: HTMLElement = elementById('about', HTMLElement);
    const licenses: HTMLElement = elementById('licenses', HTMLElement);
    within(menu).getByRole('button', {name: 'About'}).click();

    within(about).getByRole('button', {name: 'Licenses'}).click();

    expect(licenses.hidden).toBe(false);
    expect(within(licenses).queryByText('OFL-1.1')).not.toBeNull();

    within(licenses).getByRole('button', {name: 'Back'}).click();
    jest.advanceTimersByTime(ZOOM_SCREEN_MS);

    expect(licenses.hidden).toBe(true);
    expect(about.hidden).toBe(false);
    expect(document.activeElement).toBe(
      within(about).getByRole('button', {name: 'Licenses'}),
    );
  });
});

describe('the settings screen', () => {
  it('opens over the board from Settings and closes with Back, leaving the menu', async () => {
    const {menu} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    const settings: HTMLElement = elementById('settings', HTMLElement);

    within(menu).getByRole('button', {name: 'Settings'}).click();

    expect(settings.hidden).toBe(false);
    expect(
      within(settings).queryByRole('slider', {name: 'Music volume'}),
    ).not.toBeNull();

    within(settings).getByRole('button', {name: 'Back'}).click();
    jest.advanceTimersByTime(ZOOM_SCREEN_MS);

    expect(settings.hidden).toBe(true);
    expect(menu.hidden).toBe(false);
    expect(document.activeElement).toBe(
      within(menu).getByRole('button', {name: 'Settings'}),
    );
  });

  it('opens over the pause screen and closes on Escape, leaving the game paused', async () => {
    const {startButton, drawnBall} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    startButton.click();
    jest.advanceTimersByTime(10 * GAME_TICK_MS);
    window.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'}));
    const pause: HTMLElement = elementById('pause', HTMLElement);
    const settings: HTMLElement = elementById('settings', HTMLElement);
    within(pause).getByRole('button', {name: 'Settings'}).click();
    nextFrame();
    const before: Point = drawnBall();

    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}),
    );
    jest.advanceTimersByTime(ZOOM_SCREEN_MS + FOUR_TICKS_MS);

    expect(settings.hidden).toBe(true);
    expect(pause.hidden).toBe(false);
    expect(drawnBall()).toEqual(before);
    expect(document.activeElement).toBe(
      within(pause).getByRole('button', {name: 'Settings'}),
    );
  });
});

describe('sound effects', () => {
  const PLATFORM_AT_X_100_UNDER_THE_BALL: number[] = [0, 0.5, 0.99];
  const A_PLATFORM_AT_X_100_WITH_A_HEART_IN_ITS_MIDDLE: number[] = [
    0, 0.5, 0, 0.5, 0.99,
  ];
  const A_PLATFORM_AT_X_100_WITH_AN_ITEM_IN_ITS_MIDDLE: number[] =
    A_PLATFORM_AT_X_100_WITH_A_HEART_IN_ITS_MIDDLE;
  let webAudio: {contexts: FakeAudioContext[]; remove: () => void};

  beforeEach(() => {
    webAudio = givenWebAudio();
  });

  afterEach(() => webAudio.remove());

  async function givenTheGamePageWithSound(
    randomNumbers: number[],
    config?: GameConfig,
  ): Promise<{page: GamePage; audio: FakeAudioContext}> {
    const page: GamePage = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers,
      config,
    });
    await soundsLoaded();
    return {page, audio: webAudio.contexts[0]};
  }

  it('loads the 11 sounds once when the page loads, and starts the audio only on Start', async () => {
    const {page, audio} = await givenTheGamePageWithSound(NO_PLATFORMS);
    expect(audio.decoded.sort()).toEqual([
      'bounce.wav',
      'explosion.wav',
      'fireball.wav',
      'glass-break.wav',
      'goo.wav',
      'heart.wav',
      'ice-scrape.wav',
      'life-lost.wav',
      'spikes-back.wav',
      'whoosh.wav',
      'wormhole.wav',
    ]);
    expect(audio.state).toBe('suspended');

    page.startButton.click();

    expect(audio.state).toBe('running');
  });

  it('plays the life-lost sound when the ball falls onto the bottom spikes', async () => {
    const {page, audio} = await givenTheGamePageWithSound(NO_PLATFORMS);
    page.startButton.click();

    jest.advanceTimersByTime(ONE_FALL_TO_THE_BOTTOM_MS);

    expect(page.lives()).toBe('2');
    expect(audio.started).toEqual([{decodedFrom: 'life-lost.wav'}]);
  });

  it('plays one bounce when a platform catches the falling ball, and none while the ball rests on it', async () => {
    const {page, audio} = await givenTheGamePageWithSound(
      PLATFORM_AT_X_100_UNDER_THE_BALL,
    );
    page.startButton.click();

    jest.advanceTimersByTime(ONE_FALL_TO_THE_BOTTOM_MS + 500);

    expect(page.lives()).toBe('3');
    expect(audio.started).toEqual([{decodedFrom: 'bounce.wav'}]);
  });

  it('plays the glass sound when the ball falls from the top onto a glass platform, fast enough to break it, and goes on falling to the spikes', async () => {
    const onlyGlass: GameConfig = {
      ...TEST_CONFIG,
      spawning: {
        basic: {
          chance: 0,
          friction: 0,
          bounce: 0.25,
          topSpeedShare: 1,
          cornerKick: 25,
          items: {},
        },
        glass: {...NO_GLASS, chance: 1},
        sticky: NO_STICKY,
        ice: NO_ICE,
      },
    };
    const {page, audio} = await givenTheGamePageWithSound(
      PLATFORM_AT_X_100_UNDER_THE_BALL,
      onlyGlass,
    );
    page.startButton.click();

    for (
      let tick = 0;
      page.lives() === '3' && tick < TICKS_TO_WAIT_AT_MOST;
      tick++
    ) {
      jest.advanceTimersByTime(GAME_TICK_MS);
    }

    expect(page.lives()).toBe('2');
    expect(audio.started.slice(0, 2)).toEqual([
      {decodedFrom: 'glass-break.wav'},
      {decodedFrom: 'life-lost.wav'},
    ]);
  });

  it('plays the goo sound, and no bounce, when a sticky platform catches the falling ball', async () => {
    const onlySticky: GameConfig = {
      ...TEST_CONFIG,
      spawning: {
        basic: {
          chance: 0,
          friction: 0,
          bounce: 0.25,
          topSpeedShare: 1,
          cornerKick: 25,
          items: {},
        },
        glass: NO_GLASS,
        sticky: {...NO_STICKY, chance: 1},
        ice: NO_ICE,
      },
    };
    const {page, audio} = await givenTheGamePageWithSound(
      PLATFORM_AT_X_100_UNDER_THE_BALL,
      onlySticky,
    );
    page.startButton.click();

    jest.advanceTimersByTime(ONE_FALL_TO_THE_BOTTOM_MS + 500);

    expect(page.lives()).toBe('3');
    expect(audio.started).toEqual([{decodedFrom: 'goo.wav'}]);
  });

  it('plays the ice scrape, and no bounce, when an ice platform catches the falling ball', async () => {
    const onlyIce: GameConfig = {
      ...TEST_CONFIG,
      spawning: {
        basic: {
          chance: 0,
          friction: 0,
          bounce: 0.25,
          topSpeedShare: 1,
          cornerKick: 25,
          items: {},
        },
        glass: NO_GLASS,
        sticky: NO_STICKY,
        ice: {...NO_ICE, chance: 1, bounce: 0},
      },
    };
    const {page, audio} = await givenTheGamePageWithSound(
      PLATFORM_AT_X_100_UNDER_THE_BALL,
      onlyIce,
    );
    page.startButton.click();

    jest.advanceTimersByTime(ONE_FALL_TO_THE_BOTTOM_MS + 500);

    expect(page.lives()).toBe('3');
    expect(audio.started).toEqual([{decodedFrom: 'ice-scrape.wav'}]);
  });

  it('plays the heart sound when the ball falls onto a heart (rolls: 0 makes a platform, 0.5 puts it at x = 100, 0 gives it a heart, 0.5 puts the heart in its middle)', async () => {
    const {page, audio} = await givenTheGamePageWithSound(
      A_PLATFORM_AT_X_100_WITH_A_HEART_IN_ITS_MIDDLE,
    );
    page.startButton.click();

    for (
      let tick = 0;
      page.lives() === '3' && tick < TICKS_TO_WAIT_AT_MOST;
      tick++
    ) {
      jest.advanceTimersByTime(GAME_TICK_MS);
    }

    expect(audio.started).toContainEqual({decodedFrom: 'heart.wav'});
  });

  it('plays the fireball sound when the ball falls onto a fireball, and the explosion sound when it then burns through the platform under it (rolls: 0 makes a platform, 0.5 puts it at x = 100, 0 gives it a fireball, 0.5 puts the fireball in its middle)', async () => {
    const {page, audio} = await givenTheGamePageWithSound(
      A_PLATFORM_AT_X_100_WITH_AN_ITEM_IN_ITS_MIDDLE,
      ONLY_FIREBALLS,
    );
    page.startButton.click();

    for (
      let tick = 0;
      !audio.started.some(sound => sound.decodedFrom === 'explosion.wav') &&
      tick < TICKS_TO_WAIT_AT_MOST;
      tick++
    ) {
      jest.advanceTimersByTime(GAME_TICK_MS);
    }

    expect(audio.started).toEqual([
      {decodedFrom: 'fireball.wav'},
      {decodedFrom: 'explosion.wav'},
    ]);
  });

  it('plays the wormhole sound when the ball falls onto a wormhole (rolls: 0 makes a platform, 0.5 puts it at x = 100, 0 gives it a wormhole, 0.5 puts the wormhole in its middle)', async () => {
    const {page, audio} = await givenTheGamePageWithSound(
      A_PLATFORM_AT_X_100_WITH_AN_ITEM_IN_ITS_MIDDLE,
      ONLY_WORMHOLES,
    );
    page.startButton.click();

    for (
      let tick = 0;
      audio.started.length === 0 && tick < TICKS_TO_WAIT_AT_MOST;
      tick++
    ) {
      jest.advanceTimersByTime(GAME_TICK_MS);
    }

    expect(audio.started).toEqual([{decodedFrom: 'wormhole.wav'}]);
  });

  it('plays one whoosh when the ball, steered right off the platform it took the wormhole on, falls out of the bottom and comes back in at the top, all within the 3 s the wormhole is open', async () => {
    const wormholeMs = 3000;
    const wormholesOpenFor3Seconds: GameConfig = {
      ...ONLY_WORMHOLES,
      items: {
        ...ONLY_WORMHOLES.items,
        wormhole: {...ONLY_WORMHOLES.items.wormhole, durationMs: wormholeMs},
      },
    };
    const {page, audio} = await givenTheGamePageWithSound(
      A_PLATFORM_AT_X_100_WITH_AN_ITEM_IN_ITS_MIDDLE,
      wormholesOpenFor3Seconds,
    );
    page.startButton.click();
    for (
      let tick = 0;
      audio.started.length === 0 && tick < TICKS_TO_WAIT_AT_MOST;
      tick++
    ) {
      jest.advanceTimersByTime(GAME_TICK_MS);
    }

    press(KEY_RIGHT);
    jest.advanceTimersByTime(wormholeMs - GAME_TICK_MS);

    expect(page.lives()).toBe('3');
    expect(
      audio.started.filter(sound => sound.decodedFrom === 'whoosh.wav'),
    ).toHaveLength(1);
  });

  it('plays the spikes sound when the wormhole closes after its 2 s and the spikes grow back, and not before', async () => {
    const {page, audio} = await givenTheGamePageWithSound(
      A_PLATFORM_AT_X_100_WITH_AN_ITEM_IN_ITS_MIDDLE,
      ONLY_WORMHOLES,
    );
    page.startButton.click();
    for (
      let tick = 0;
      audio.started.length === 0 && tick < TICKS_TO_WAIT_AT_MOST;
      tick++
    ) {
      jest.advanceTimersByTime(GAME_TICK_MS);
    }

    jest.advanceTimersByTime(WORMHOLE_MS - GAME_TICK_MS);
    const beforeItCloses: string[] = audio.started.map(
      sound => sound.decodedFrom,
    );
    jest.advanceTimersByTime(2 * GAME_TICK_MS);

    expect(beforeItCloses).not.toContain('spikes-back.wav');
    expect(audio.started).toContainEqual({decodedFrom: 'spikes-back.wav'});
  });

  it("plays a sample bounce at 40 % when the effects slider is let go at 4 in the menu's settings, before any game", async () => {
    const {page, audio} = await givenTheGamePageWithSound(NO_PLATFORMS);
    within(page.menu).getByRole('button', {name: 'Settings'}).click();
    const slider: HTMLInputElement = within(
      elementById('settings', HTMLElement),
    ).getByRole('slider', {name: 'Effects volume'}) as HTMLInputElement;

    slider.value = '4';
    slider.dispatchEvent(new Event('change', {bubbles: true}));

    expect(audio.state).toBe('running');
    expect(audio.gain.gain.value).toBe(0.4);
    expect(audio.started).toEqual([{decodedFrom: 'bounce.wav'}]);
  });

  it('plays nothing once Mute all is checked in the settings', async () => {
    const {page, audio} = await givenTheGamePageWithSound(NO_PLATFORMS);
    within(page.menu).getByRole('button', {name: 'Settings'}).click();
    within(elementById('settings', HTMLElement))
      .getByRole('checkbox', {name: 'Mute all'})
      .click();
    within(elementById('settings', HTMLElement))
      .getByRole('button', {name: 'Back'})
      .click();
    jest.advanceTimersByTime(ZOOM_SCREEN_MS);
    page.startButton.click();

    jest.advanceTimersByTime(ONE_FALL_TO_THE_BOTTOM_MS);

    expect(page.lives()).toBe('2');
    expect(audio.started).toEqual([]);
  });
});

describe('starting a game', () => {
  it('hides the menu, focuses the canvas and rolls in the HUD with 3 lives and a score of 0', async () => {
    const {startButton, menu, canvas, lives, score} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    const hud = elementById('hud', HTMLElement);

    startButton.click();

    expect(menu.hidden).toBe(true);
    expect(hud.hidden).toBe(false);
    expect(hud.classList.contains('rolling-in')).toBe(true);
    expect(document.activeElement).toBe(canvas);
    expect(lives()).toBe('3');
    expect(score()).toBe('0');
  });

  it('hides the mouse cursor over the whole page', async () => {
    const {startButton} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });

    startButton.click();

    expect(document.body.classList.contains(CURSOR_HIDDEN_CLASS)).toBe(true);
  });

  it('draws the ball at the top middle of the board', async () => {
    const {startButton, drawnBall} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });

    startButton.click();
    nextFrame();

    expect(drawnBall()).toEqual(aPoint(150, 30));
  });
});

describe('spikes', () => {
  const spikesHaveGrown = () =>
    elementById('spikes', HTMLElement).classList.contains('grown');

  it('stay retracted behind the menu', async () => {
    await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });

    expect(spikesHaveGrown()).toBe(false);
  });

  it('grow out of the top and the bottom edge in the 300 ms the HUD rolls in', async () => {
    const {startButton} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });

    startButton.click();

    const strips = Array.from(
      document.querySelectorAll<HTMLElement>('#spikes .spike-strip'),
    );
    expect(spikesHaveGrown()).toBe(true);
    expect(strips.map(strip => strip.style.transitionDuration)).toEqual([
      '300ms',
      '300ms',
    ]);
  });

  it('retract into the edges at game over while the HUD rolls out', async () => {
    const {startButton, menu} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    startButton.click();

    jest.advanceTimersByTime(3 * ONE_FALL_TO_THE_BOTTOM_MS);

    expect(menu.hidden).toBe(false);
    expect(spikesHaveGrown()).toBe(false);
  });
});

describe('a running game', () => {
  it('lets the ball fall and scores the whole pixels it has fallen', async () => {
    const {startButton, score} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    startButton.click();

    jest.advanceTimersByTime(10 * GAME_TICK_MS);

    // 0.1 + 0.2 + … + 1.0 = 5.5 px after 10 ticks
    expect(score()).toBe('5');
  });

  it.each([
    ['right', 'the right arrow', (): void => press(KEY_RIGHT), 26],
    ['left', 'the left arrow', (): void => press(KEY_LEFT), -26],
    ['right', 'the Right touch button', (): void => hold('Right'), 26],
    ['left', 'the Left touch button', (): void => hold('Left'), -26],
  ])(
    'moves the ball %s at 6.5 px per tick, its top speed, once %s has been held for 5 ticks (1.3 px faster each tick): the 8th frame, right on a tick, draws the ball after its 7th tick, and the next 4 ticks move it by %d px',
    async (
      _direction: string,
      _control: string,
      steer: () => void,
      moved: number,
    ) => {
      const {startButton, drawnBall} = await givenTheGamePage({
        screen: SCREEN_1024_BY_600,
        randomNumbers: NO_PLATFORMS,
      });
      startButton.click();
      steer();
      jest.advanceTimersByTime(2 * FOUR_TICKS_MS);
      const before: number = drawnBall().x;

      jest.advanceTimersByTime(FOUR_TICKS_MS);

      expect(drawnBall().x - before).toBe(moved);
    },
  );

  it.each([
    [
      'the right arrow is released',
      (): void => press(KEY_RIGHT),
      (): void => release(KEY_RIGHT),
    ],
    [
      'the Right touch button is lifted',
      (): void => hold('Right'),
      (): void => lift('Right'),
    ],
  ])(
    'slows the ball to a stop within 4 ticks after %s, from 5.2 px a tick by 1.3 px a tick',
    async (_control: string, steer: () => void, letGo: () => void) => {
      const {startButton, drawnBall} = await givenTheGamePage({
        screen: SCREEN_1024_BY_600,
        randomNumbers: NO_PLATFORMS,
      });
      startButton.click();
      steer();
      jest.advanceTimersByTime(FOUR_TICKS_MS);
      letGo();
      jest.advanceTimersByTime(FOUR_TICKS_MS);
      const before: number = drawnBall().x;

      jest.advanceTimersByTime(FOUR_TICKS_MS);

      expect(drawnBall().x).toBe(before);
    },
  );

  it('ignores other keys, leaving the ball in the middle of the board', async () => {
    const {startButton, drawnBall} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    startButton.click();

    press(KEY_UP);
    jest.advanceTimersByTime(FOUR_TICKS_MS);

    expect(drawnBall().x).toBe(150);
  });

  it('scrolls the stars up, the far layer slower than the near one', async () => {
    const {startButton, drawnStars} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    startButton.click();
    jest.advanceTimersByTime(FOUR_TICKS_MS);
    const before = drawnStars();

    // 40 game ticks
    jest.advanceTimersByTime(10 * FOUR_TICKS_MS);

    // 40 · 0.6 = 24 units and 40 · 1.35 = 54 units
    expect(drawnStars().far - before.far).toBe(-24);
    expect(drawnStars().near - before.near).toBe(-54);
  });

  it('costs a life when the ball reaches the bottom and puts the ball back at the top', async () => {
    const {startButton, lives, drawnBall} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    startButton.click();

    jest.advanceTimersByTime(ONE_FALL_TO_THE_BOTTOM_MS - GAME_TICK_MS);
    expect(lives()).toBe('3');

    jest.advanceTimersByTime(GAME_TICK_MS);
    expect(lives()).toBe('2');
    nextFrame();
    expect(drawnBall()).toEqual(aPoint(150, 30));
  });

  it('blinks the leftmost life ball when a life is lost and then takes it away', async () => {
    const {startButton} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    const lifeBalls = () =>
      Array.from(document.querySelectorAll('#hud .life')).map(ball =>
        ball.classList.contains('life-lost') ? 'blinking' : 'ball',
      );
    startButton.click();
    expect(lifeBalls()).toEqual(['ball', 'ball', 'ball']);

    jest.advanceTimersByTime(ONE_FALL_TO_THE_BOTTOM_MS);
    expect(lifeBalls()).toEqual(['blinking', 'ball', 'ball']);

    jest.advanceTimersByTime(LIFE_BLINK_MS);
    expect(lifeBalls()).toEqual(['ball', 'ball']);
  });

  it('blinks the ball on the board for the respawn.passThroughMs of the config, sampled every 80 ms, then draws it steadily for the next 5 frames (400 ms)', async () => {
    const {startButton, drawnBall} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    startButton.click();
    jest.advanceTimersByTime(ONE_FALL_TO_THE_BOTTOM_MS);
    const drawnInFrames: (frames: number) => boolean[] = frames => {
      const drawn: boolean[] = [];
      for (let frame = 0; frame < frames; frame++) {
        jest.advanceTimersByTime(FOUR_TICKS_MS);
        drawn.push(!Number.isNaN(drawnBall().x));
      }
      return drawn;
    };
    const framesPassingThrough: number = Math.floor(
      TEST_CONFIG.respawn.passThroughMs / FOUR_TICKS_MS,
    );

    const whilePassingThrough: boolean[] = drawnInFrames(framesPassingThrough);
    const afterwards: boolean[] = drawnInFrames(5);

    expect(whilePassingThrough).toContain(true);
    expect(whilePassingThrough).toContain(false);
    expect(afterwards).not.toContain(false);
  });

  it('keeps the score while the ball is put back at the top', async () => {
    const {startButton, score} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    startButton.click();

    jest.advanceTimersByTime(ONE_FALL_TO_THE_BOTTOM_MS - GAME_TICK_MS);
    const scoreBeforeLifeLost = score();
    jest.advanceTimersByTime(GAME_TICK_MS);

    // 446.5 px fallen in 94 ticks; adding up 0.1 steps may land just below it
    expect(Number(scoreBeforeLifeLost)).toBeGreaterThanOrEqual(445);
    expect(Number(scoreBeforeLifeLost)).toBeLessThanOrEqual(446);
    expect(score()).toBe(scoreBeforeLifeLost);
  });
});

describe('game time', () => {
  // From x = 50 the platform rises clear of the ball, which falls at x = 150.
  const ONE_PLATFORM_AT_X_50 = [0, 0.25, 0.99];

  it('keeps the game at its speed when frames come only every 60 ms: 3 ticks a frame, 30 ticks in 10 frames, 0.1 · 30 · 31 / 2 = 46.5 px fallen', async () => {
    frameMs = 3 * GAME_TICK_MS;
    const {startButton, score} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    startButton.click();

    jest.advanceTimersByTime(10 * frameMs);

    expect(score()).toBe('46');
  });

  it('slows the game down rather than make up more than 5 ticks in a frame: 2 frames a second apart run 10 ticks, 0.1 · 10 · 11 / 2 = 5.5 px fallen', async () => {
    frameMs = 1000;
    const {startButton, score} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    startButton.click();

    jest.advanceTimersByTime(2 * frameMs);

    expect(score()).toBe('5');
  });

  it('draws a platform on its way on a frame halfway between two ticks: halfway from y 488 to y 485 is 486.5, drawn at 487', async () => {
    frameMs = GAME_TICK_MS / 2;
    const {startButton, drawnPlatforms} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: ONE_PLATFORM_AT_X_50,
    });
    startButton.click();
    // made at y = 500 on the 10th tick, at 488 after the 14th and 485 after the 15th, which the frame right on it draws at 488
    jest.advanceTimersByTime(15 * GAME_TICK_MS);
    expect(drawnPlatforms()).toEqual([aPoint(50, 488)]);

    nextFrame();

    expect(drawnPlatforms()).toEqual([aPoint(50, 487)]);
  });
});

describe('held arrows in a running game, where 4 ticks of steering from rest at x = 150 show the ball 8 px further', () => {
  async function givenARunningGame(): Promise<GamePage> {
    const page: GamePage = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    page.startButton.click();
    return page;
  }

  function xAfterFourTicks({drawnBall}: GamePage): number {
    jest.advanceTimersByTime(FOUR_TICKS_MS);
    return drawnBall().x;
  }

  it.each([
    ['Shift', 'the left arrow', () => press(KEY_LEFT)],
    ['Shift', 'the Left touch button', () => hold('Left')],
    [KEY_RIGHT, 'the Left touch button', () => hold('Left')],
  ])(
    'ignores a stray %s release while holding %s',
    async (strayKey, _control, holdLeft) => {
      const page: GamePage = await givenARunningGame();
      holdLeft();

      release(strayKey);

      expect(xAfterFourTicks(page)).toBe(142);
    },
  );

  it('keeps steering right when the earlier left arrow repeats', async () => {
    const page: GamePage = await givenARunningGame();
    press(KEY_LEFT);
    press(KEY_RIGHT);

    press(KEY_LEFT, {repeat: true});

    expect(xAfterFourTicks(page)).toBe(158);
  });

  it.each([
    [KEY_RIGHT, KEY_LEFT, 142],
    [KEY_LEFT, KEY_RIGHT, 158],
  ])(
    'releasing %s after pressing left, then right, leaves %s steering to x = %i until it is released too',
    async (firstReleased, lastReleased, steeredX) => {
      const page: GamePage = await givenARunningGame();
      press(KEY_LEFT);
      press(KEY_RIGHT);

      release(firstReleased);
      expect(xAfterFourTicks(page)).toBe(steeredX);

      release(lastReleased);
      const xOnceStopped: number = xAfterFourTicks(page);
      expect(xAfterFourTicks(page)).toBe(xOnceStopped);
    },
  );

  it('forgets held arrows on pause, even if a key repeats after Resume', async () => {
    const page: GamePage = await givenARunningGame();
    press(KEY_LEFT);
    press('Escape');
    press('Escape');

    press(KEY_LEFT, {repeat: true});
    expect(xAfterFourTicks(page)).toBe(150);

    press(KEY_RIGHT);
    release(KEY_RIGHT);
    expect(xAfterFourTicks(page)).toBe(150);
  });

  it('does not restore an arrow held at game over in the next game', async () => {
    const page: GamePage = await givenARunningGame();
    press(KEY_LEFT);
    jest.advanceTimersByTime(3 * ONE_FALL_TO_THE_BOTTOM_MS);
    page.startButton.click();

    press(KEY_RIGHT);
    release(KEY_RIGHT);

    expect(xAfterFourTicks(page)).toBe(150);
  });
});

describe('touch controls in a running game', () => {
  it('turn the ball left again when Right is lifted while Left is still held: at top speed left 8 ticks later, after braking from 5.2 px a tick right', async () => {
    const {startButton, drawnBall} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    startButton.click();
    hold('Left', 1);
    hold('Right', 2);
    jest.advanceTimersByTime(FOUR_TICKS_MS);
    lift('Right', 2);
    jest.advanceTimersByTime(2 * FOUR_TICKS_MS);
    const before = drawnBall().x;

    jest.advanceTimersByTime(FOUR_TICKS_MS);

    expect(drawnBall().x - before).toBe(-26);
  });

  it('do nothing before the game is started', async () => {
    const {startButton, drawnBall} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    hold('Right');

    startButton.click();
    jest.advanceTimersByTime(FOUR_TICKS_MS);

    expect(drawnBall().x).toBe(150);
  });
});

describe('game over', () => {
  async function givenAGameAfterThreeFalls(): Promise<GamePage> {
    const page = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    page.startButton.click();
    jest.advanceTimersByTime(3 * ONE_FALL_TO_THE_BOTTOM_MS);
    return page;
  }

  it('comes after the third life is lost and shows the menu again with "Game Over" and the final score', async () => {
    const {startButton, lives, score, menu, gameOverMessage, finalScore} =
      await givenTheGamePage({
        screen: SCREEN_1024_BY_600,
        randomNumbers: NO_PLATFORMS,
      });
    startButton.click();
    jest.advanceTimersByTime(3 * ONE_FALL_TO_THE_BOTTOM_MS - GAME_TICK_MS);
    const scoreBeforeTheLastFall = score();

    jest.advanceTimersByTime(GAME_TICK_MS);

    expect(lives()).toBe('0');
    expect(menu.hidden).toBe(false);
    expect(gameOverMessage.hidden).toBe(false);
    expect(gameOverMessage.textContent).toContain('Game Over');
    // three falls of 456 px each
    expect(Number(finalScore())).toBeGreaterThan(1300);
    expect(finalScore()).toBe(scoreBeforeTheLastFall);
  });

  it('selects Start again once the new high score is saved and its board closed, so Enter can start the next game', async () => {
    const {startButton} = await givenAGameAfterThreeFalls();
    const highScores: HTMLElement = elementById('high-scores', HTMLElement);
    pressOn(document.activeElement as HTMLElement, 'Enter');

    within(highScores).getByRole('button', {name: 'Back'}).click();
    jest.advanceTimersByTime(ZOOM_SCREEN_MS);

    expect(highScores.hidden).toBe(true);
    expect(document.activeElement).toBe(startButton);
  });

  it('shows the same final score as the counter when the last life is lost at the top', async () => {
    // every platform tick makes a platform at x = 100, under the ball, with no
    // item (roll 0.99), so the ball is always carried up over the top
    const platformsUnderTheBall = Array.from({length: 200}, () => [
      0, 0.5, 0.99,
    ]).flat();
    const {startButton, menu, score, finalScore} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: platformsUnderTheBall,
    });
    startButton.click();
    let scoreBeforeGameOver = score();
    for (let tick = 0; menu.hidden && tick < TICKS_TO_WAIT_AT_MOST; tick++) {
      scoreBeforeGameOver = score();
      jest.advanceTimersByTime(GAME_TICK_MS);
    }

    expect(menu.hidden).toBe(false);
    expect(finalScore()).toBe(scoreBeforeGameOver);
  });

  it('rolls the HUD out and then hides it without a score', async () => {
    const {menu, score} = await givenAGameAfterThreeFalls();
    const hud = elementById('hud', HTMLElement);

    expect(menu.hidden).toBe(false);
    expect(hud.classList.contains('rolling-out')).toBe(true);

    jest.advanceTimersByTime(HUD_ROLL_MS);

    expect(hud.hidden).toBe(true);
    expect(score()).toBe('');
  });

  it('clears the ball and the platforms, and keeps the stars scrolling', async () => {
    const platformsEveryTick = Array.from({length: 200}, () => [
      0, 0.5, 0.99,
    ]).flat();
    const {startButton, menu, score, drawnBall, drawnPlatforms, drawnStars} =
      await givenTheGamePage({
        screen: SCREEN_1024_BY_600,
        randomNumbers: platformsEveryTick,
      });
    startButton.click();
    for (let tick = 0; menu.hidden && tick < TICKS_TO_WAIT_AT_MOST; tick++) {
      jest.advanceTimersByTime(GAME_TICK_MS);
    }
    jest.advanceTimersByTime(FOUR_TICKS_MS);
    const before = drawnStars();

    jest.advanceTimersByTime(10 * FOUR_TICKS_MS);

    // no pixel of the ball's highlight anywhere on the board
    expect(drawnBall().x).toBeNaN();
    expect(drawnPlatforms()).toEqual([]);
    expect(score()).toBe('');
    expect(drawnStars().far - before.far).toBe(-24);
    expect(drawnStars().near - before.near).toBe(-54);
  });

  it('shows the mouse cursor again', async () => {
    await givenAGameAfterThreeFalls();

    expect(document.body.classList.contains(CURSOR_HIDDEN_CLASS)).toBe(false);
  });

  it('lets a new game start with 3 lives, hiding the menu and the mouse cursor again', async () => {
    const {startButton, menu, lives} = await givenAGameAfterThreeFalls();

    startButton.click();

    expect(lives()).toBe('3');
    expect(menu.hidden).toBe(true);
    expect(document.body.classList.contains(CURSOR_HIDDEN_CLASS)).toBe(true);
  });

  it('draws the new game with the same images, making no new canvas', async () => {
    const {startButton, canvasesMade, drawnBall} =
      await givenAGameAfterThreeFalls();
    const canvasesBefore = canvasesMade();

    startButton.click();
    nextFrame();

    expect(canvasesMade()).toBe(canvasesBefore);
    expect(drawnBall()).toEqual(aPoint(150, 30));
  });
});

describe('high scores', () => {
  const ALL_ABOVE_THREE_FALLS: GameConfig = {
    ...TEST_CONFIG,
    highScores: TEST_CONFIG.highScores.map((entry: HighScore) => ({
      ...entry,
      score: 9000,
    })),
  };

  function highScoresScreen(): HTMLElement {
    return elementById('high-scores', HTMLElement);
  }

  function rows(): string[] {
    return Array.from(
      highScoresScreen().querySelectorAll('tr'),
      (row: HTMLTableRowElement) =>
        Array.from(row.cells, (cell: HTMLTableCellElement) =>
          cell.textContent?.trim(),
        ).join(' '),
    );
  }

  function highlightedRows(): number[] {
    return Array.from(highScoresScreen().querySelectorAll('tr')).flatMap(
      (row: HTMLTableRowElement, index: number) =>
        row.classList.contains('high-scores-new') ? [index] : [],
    );
  }

  function nameInput(): HTMLInputElement {
    return within(highScoresScreen()).getByRole('textbox', {
      name: 'Your name',
    }) as HTMLInputElement;
  }

  async function givenANewHighScoreAfterThreeFalls(): Promise<GamePage> {
    const page: GamePage = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    page.startButton.click();
    jest.advanceTimersByTime(3 * ONE_FALL_TO_THE_BOTTOM_MS);
    return page;
  }

  function type(text: string): void {
    nameInput().value = text;
    nameInput().dispatchEvent(new Event('input', {bubbles: true}));
  }

  async function openTheBoardFromTheMenu(config?: GameConfig): Promise<void> {
    const {menu} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
      config,
    });
    within(menu).getByRole('button', {name: 'High Scores'}).click();
  }

  it('opens the made-up scores of the config from the High Scores button of the menu, with Back selected', async () => {
    await openTheBoardFromTheMenu(GAME_CONFIG);

    expect(highScoresScreen().hidden).toBe(false);
    expect(rows()).toEqual(
      GAME_CONFIG.highScores.map(
        (entry: HighScore, rank: number) =>
          `${rank + 1}. ${entry.name} ${entry.score}`,
      ),
    );
    expect(highlightedRows()).toEqual([]);
    expect(document.activeElement).toBe(
      within(highScoresScreen()).getByRole('button', {name: 'Back'}),
    );
  });

  it('asks for a name after three falls (over 1300 points), in the empty name cell of the 9th row between 1500 and 1000, pushing the 500 of the 10th row out', async () => {
    const {finalScore} = await givenANewHighScoreAfterThreeFalls();

    expect(highScoresScreen().hidden).toBe(false);
    expect(
      within(highScoresScreen()).queryByText('New high score!', {exact: false}),
    ).not.toBeNull();
    expect(document.activeElement).toBe(nameInput());
    expect(rows()).toHaveLength(TEST_CONFIG.highScores.length);
    expect(rows()[8]).toBe(`9.  ${finalScore()}`);
    expect(rows()[9]).toBe('10. SKY 1000');
    expect(highlightedRows()).toEqual([8]);
  });

  it('saves the typed name on Enter, keeps its row highlighted, and still has it after a reload', async () => {
    const {finalScore} = await givenANewHighScoreAfterThreeFalls();
    const score: string = finalScore();
    type('ZED');

    pressOn(nameInput(), 'Enter');

    expect(rows()[8]).toBe(`9. ZED ${score}`);
    expect(highlightedRows()).toEqual([8]);
    expect(document.activeElement).toBe(
      within(highScoresScreen()).getByRole('button', {name: 'Back'}),
    );

    await openTheBoardFromTheMenu();

    expect(rows()[8]).toBe(`9. ZED ${score}`);
    expect(rows()[9]).toBe('10. SKY 1000');
  });

  it('saves the name on OK too, in capitals', async () => {
    const {finalScore} = await givenANewHighScoreAfterThreeFalls();
    type('Ann B');

    within(highScoresScreen()).getByRole('button', {name: 'OK'}).click();

    expect(rows()[8]).toBe(`9. ANN B ${finalScore()}`);
  });

  it('keeps the score as ??? when Escape closes the screen before a name is typed, and selects Start again', async () => {
    const {finalScore, startButton} = await givenANewHighScoreAfterThreeFalls();
    const score: string = finalScore();

    pressOn(nameInput(), 'Escape');
    jest.advanceTimersByTime(ZOOM_SCREEN_MS);

    expect(highScoresScreen().hidden).toBe(true);
    expect(document.activeElement).toBe(startButton);
    await openTheBoardFromTheMenu();
    expect(rows()[8]).toBe(`9. ??? ${score}`);
  });

  it('shows only the menu, with Start selected, when three falls make less than every score of the board (all 9000)', async () => {
    const {startButton} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
      config: ALL_ABOVE_THREE_FALLS,
    });
    startButton.click();

    jest.advanceTimersByTime(3 * ONE_FALL_TO_THE_BOTTOM_MS);

    expect(highScoresScreen().hidden).toBe(true);
    expect(document.activeElement).toBe(startButton);
  });

  it('falls back to the config when the saved board is not one', async () => {
    localStorage.setItem(HIGH_SCORES_STORAGE_KEY, '{"not": "a board"}');

    await openTheBoardFromTheMenu();

    expect(rows()[0]).toBe(
      `1. ${TEST_CONFIG.highScores[0].name} ${TEST_CONFIG.highScores[0].score}`,
    );
  });
});

describe('platforms in a running game', () => {
  // The first platform tick rolls 0 (below 0.5: make a platform), then a place
  // roll r puts it at x = r · (300 − 100), then the item roll 0.99 puts nothing
  // on it; every later chance roll is 0.99.
  const ONE_PLATFORM_AT_X_50 = [0, 0.25, 0.99];
  const ONE_PLATFORM_AT_X_100_UNDER_THE_BALL = [0, 0.5, 0.99];

  it('appears at the bottom on a platform tick (every 200 ms) and is drawn', async () => {
    const {startButton, drawnPlatforms} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: ONE_PLATFORM_AT_X_50,
    });
    startButton.click();

    // made at y = 500, right under the board, on the 10th tick, and drawn one tick behind
    jest.advanceTimersByTime(PLATFORM_TICK_MS + GAME_TICK_MS);
    expect(drawnPlatforms()).toEqual([]);

    jest.advanceTimersByTime(GAME_TICK_MS);
    expect(drawnPlatforms().at(-1)).toEqual(aPoint(50, 497));
  });

  it('rises 3 px per game tick', async () => {
    const {startButton, drawnPlatforms} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: ONE_PLATFORM_AT_X_50,
    });
    startButton.click();
    jest.advanceTimersByTime(FOUR_TICKS_MS * 3);
    const before = drawnPlatforms().at(-1)?.y ?? NaN;

    jest.advanceTimersByTime(FOUR_TICKS_MS);

    expect(drawnPlatforms().at(-1)?.y).toBe(before - 12);
  });

  it('is gone once it has risen over the top', async () => {
    const {startButton, drawnPlatforms} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: ONE_PLATFORM_AT_X_50,
    });
    startButton.click();
    jest.advanceTimersByTime(
      PLATFORM_TICK_MS +
        TICKS_FOR_A_PLATFORM_TO_RISE_OVER_THE_TOP * GAME_TICK_MS,
    );

    nextFrame();

    expect(drawnPlatforms()).toEqual([]);
  });

  it('catches the falling ball, which then stops scoring', async () => {
    const {startButton, lives, score} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: ONE_PLATFORM_AT_X_100_UNDER_THE_BALL,
    });
    startButton.click();
    jest.advanceTimersByTime(ONE_FALL_TO_THE_BOTTOM_MS);
    const scoreOnThePlatform = score();

    // without the platform, the ball would have hit the bottom by now
    jest.advanceTimersByTime(500);

    expect(lives()).toBe('3');
    expect(score()).toBe(scoreOnThePlatform);
  });

  it('carries the ball up over the top, which costs a life', async () => {
    const {startButton, lives} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: ONE_PLATFORM_AT_X_100_UNDER_THE_BALL,
    });
    startButton.click();

    // caught: no life lost by the time the ball would have hit the bottom
    jest.advanceTimersByTime(ONE_FALL_TO_THE_BOTTOM_MS);
    expect(lives()).toBe('3');

    jest.advanceTimersByTime(
      PLATFORM_TICK_MS +
        TICKS_FOR_A_PLATFORM_TO_RISE_OVER_THE_TOP * GAME_TICK_MS -
        ONE_FALL_TO_THE_BOTTOM_MS,
    );
    expect(lives()).toBe('2');
  });

  it('scores nothing for putting the ball back at the top after it was carried over', async () => {
    const {startButton, lives, score} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: ONE_PLATFORM_AT_X_100_UNDER_THE_BALL,
    });
    startButton.click();
    // the ball rests on the platform and goes over the top a few ticks
    // before the platform does, so step tick by tick to the tick that costs the life
    let scoreBeforeTheTop = score();
    for (
      let tick = 0;
      lives() === '3' && tick < TICKS_TO_WAIT_AT_MOST;
      tick++
    ) {
      scoreBeforeTheTop = score();
      jest.advanceTimersByTime(GAME_TICK_MS);
    }

    expect(lives()).toBe('2');
    expect(score()).toBe(scoreBeforeTheTop);
  });

  describe('after a life is lost, with a platform made at x = 100, under the ball, on every platform tick (rolls 0, 0.5 and 0.99 for no item)', () => {
    const PLATFORMS_UNDER_THE_BALL: number[] = Array.from({length: 200}, () => [
      0, 0.5, 0.99,
    ]).flat();

    function givenAConfigPassingThroughFor(passThroughMs: number): GameConfig {
      return {
        highScores: TEST_CONFIG.highScores,
        items: TEST_CONFIG.items,
        platformBreakScore: TEST_CONFIG.platformBreakScore,
        crackedBreakScore: TEST_CONFIG.crackedBreakScore,
        lives: {start: 3, max: 5},
        respawn: {passThroughMs},
        motion: aMotion({platformRiseSpeed: 150, gravity: 250}),
        spawning: givenOnlyBasicPlatforms({
          chance: 0.5,
          friction: 0,
          bounce: 0.25,
          topSpeedShare: 1,
          cornerKick: 25,
          items: {life: 0.02},
        }),
      };
    }

    async function scoreFallenInTheTicksAfterTheFirstLostLife(
      passThroughMs: number,
      ticks: number,
    ): Promise<number> {
      const {startButton, lives, score} = await givenTheGamePage({
        screen: SCREEN_1024_BY_600,
        randomNumbers: PLATFORMS_UNDER_THE_BALL,
        config: givenAConfigPassingThroughFor(passThroughMs),
      });
      startButton.click();
      for (
        let tick = 0;
        lives() === '3' && tick < TICKS_TO_WAIT_AT_MOST;
        tick++
      ) {
        jest.advanceTimersByTime(GAME_TICK_MS);
      }
      const scoreAtTheRespawn: number = Number(score());
      jest.advanceTimersByTime(ticks * GAME_TICK_MS);
      return Number(score()) - scoreAtTheRespawn;
    }

    it('lets the ball fall freely through the platforms for the 1000 ms of the config: 0.1 · 50 · 51 / 2 = 127.5 px in 50 ticks', async () => {
      const fallen: number = await scoreFallenInTheTicksAfterTheFirstLostLife(
        1000,
        50,
      );

      expect(fallen).toBeGreaterThanOrEqual(127);
      expect(fallen).toBeLessThanOrEqual(128);
    });

    it.each([
      ['with 0 ms in the config', 0],
      ['once the 500 ms of the config are over', 500],
    ])(
      '%s, lets a platform catch the ball within 50 ticks, before it falls 127 px',
      async (_case, passThroughMs) => {
        const fallen: number = await scoreFallenInTheTicksAfterTheFirstLostLife(
          passThroughMs,
          50,
        );

        expect(fallen).toBeLessThan(127);
      },
    );
  });
});

const ONLY_FIREBALLS: GameConfig = {
  ...TEST_CONFIG,
  spawning: givenOnlyBasicPlatforms({
    chance: 0.4,
    friction: 0,
    bounce: 0.25,
    topSpeedShare: 1,
    cornerKick: 25,
    items: {fireball: 1},
  }),
};

const WORMHOLE_MS = 2000;

const ONLY_WORMHOLES: GameConfig = {
  ...TEST_CONFIG,
  items: {
    ...TEST_CONFIG.items,
    wormhole: {score: 100, durationMs: WORMHOLE_MS, topBounce: 0.5},
  },
  spawning: givenOnlyBasicPlatforms({
    chance: 0.4,
    friction: 0,
    bounce: 0.25,
    topSpeedShare: 1,
    cornerKick: 25,
    items: {wormhole: 1},
  }),
};

describe('wormholes in a running game', () => {
  const A_WORMHOLE_UNDER_THE_BALL = [0, 0.5, 0, 0.5, 0.99];

  const spikesHaveGrown = () =>
    elementById('spikes', HTMLElement).classList.contains('grown');

  function wormholeLine(): HTMLElement | null {
    return elementById('hud', HTMLElement).querySelector(
      '.power-up-wormhole .power-up-left',
    );
  }

  it('retracts the spikes and shows a full 60 px wormhole line when the ball picks up a wormhole, and grows them back and takes the line away once its 2 s are over (rolls: 0 makes a platform, 0.5 puts it at x 100, 0 gives it a wormhole, 0.5 puts the wormhole in its middle, 0.99 makes nothing more)', async () => {
    const {startButton} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: A_WORMHOLE_UNDER_THE_BALL,
      config: ONLY_WORMHOLES,
    });
    startButton.click();

    for (
      let tick = 0;
      spikesHaveGrown() && tick < TICKS_TO_WAIT_AT_MOST;
      tick++
    ) {
      jest.advanceTimersByTime(GAME_TICK_MS);
    }
    expect(spikesHaveGrown()).toBe(false);
    expect(wormholeLine()?.style.width).toBe('60px');

    jest.advanceTimersByTime(WORMHOLE_MS);
    expect(spikesHaveGrown()).toBe(true);
    expect(wormholeLine()).toBeNull();
  });
});

describe('fireballs in a running game', () => {
  const A_FIREBALL_UNDER_THE_BALL = [0, 0.5, 0, 0.5, 0.99];

  function powerUpLine(): HTMLElement | null {
    return elementById('hud', HTMLElement).querySelector(
      '.power-up-fire .power-up-left',
    );
  }

  it('shows a full 60 px power-up line in the HUD when the ball picks up a fireball, shorter 10 ticks later, and none once its 2 s are over (rolls: 0 makes a platform, 0.5 puts it at x 100, 0 gives it a fireball, 0.5 puts the fireball in its middle, 0.99 makes nothing more)', async () => {
    const {startButton} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: A_FIREBALL_UNDER_THE_BALL,
      config: ONLY_FIREBALLS,
    });
    startButton.click();
    expect(powerUpLine()).toBeNull();

    for (
      let tick = 0;
      powerUpLine() === null && tick < TICKS_TO_WAIT_AT_MOST;
      tick++
    ) {
      jest.advanceTimersByTime(GAME_TICK_MS);
    }
    expect(powerUpLine()?.style.width).toBe('60px');

    jest.advanceTimersByTime(10 * GAME_TICK_MS);
    expect(parseFloat(powerUpLine()?.style.width ?? '')).toBeLessThan(60);

    jest.advanceTimersByTime(TEST_CONFIG.items.fireball.durationMs);
    expect(powerUpLine()).toBeNull();
  });

  it("draws the burning ball in the fireball colours, with no pixel of the ball's own highlight left on the board", async () => {
    const {startButton, canvas, theme} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: A_FIREBALL_UNDER_THE_BALL,
      config: ONLY_FIREBALLS,
    });
    startButton.click();

    for (
      let tick = 0;
      powerUpLine() === null && tick < TICKS_TO_WAIT_AT_MOST;
      tick++
    ) {
      jest.advanceTimersByTime(GAME_TICK_MS);
    }
    nextFrame();

    const board: string[] = pixelsOf(canvas).flat();
    expect(board).toContain(theme.fireball.highlight);
    expect(board).not.toContain(theme.ball.highlight);
  });
});

describe('hearts in a running game', () => {
  const A_HEART_AT_THE_LEFT_END_OF_A_PLATFORM_AT_X_0 = [0, 0, 0.009, 0, 0.99];
  const A_HEART_UNDER_THE_BALL = [0, 0.5, 0, 0.5, 0.99];

  // A heart is found by its topmost shine pixel, three right of and one below its top left corner: the only one with no shine
  // left of it, above it or up and right of it. Nothing else on the board has the shine's colour.
  function drawnHearts(canvas: HTMLCanvasElement, theme: Theme): Point[] {
    const board: string[][] = pixelsOf(canvas);
    const shine = (x: number, y: number): boolean =>
      board[y]?.[x] === theme.life.shine;
    return board.flatMap((row, y) =>
      row.flatMap((_, x) =>
        shine(x, y) &&
        !shine(x - 1, y) &&
        !shine(x, y - 1) &&
        !shine(x + 1, y - 1)
          ? [aPoint(x - 3, y - 1)]
          : [],
      ),
    );
  }

  function waitUntil(done: () => boolean): void {
    for (let tick = 0; !done() && tick < TICKS_TO_WAIT_AT_MOST; tick++) {
      jest.advanceTimersByTime(GAME_TICK_MS);
    }
  }

  it('sits on a new platform for an item roll of 0.009, under the life chance of 0.01 in the test config, 16 px above it, at the place its own roll gives (rolls: 0 makes a platform, 0 puts it at x 0, 0.009 gives it a heart, 0 puts the heart at its left end, 0.99 makes nothing more)', async () => {
    const {startButton, canvas, theme, drawnPlatforms} = await givenTheGamePage(
      {
        screen: SCREEN_1024_BY_600,
        randomNumbers: A_HEART_AT_THE_LEFT_END_OF_A_PLATFORM_AT_X_0,
      },
    );
    startButton.click();

    jest.advanceTimersByTime(FOUR_TICKS_MS * 5);

    const platform: Point = drawnPlatforms()[0];
    expect(drawnHearts(canvas, theme)).toEqual([aPoint(0, platform.y - 16)]);
  });

  it('is gone with its platform once that has risen over the top (rolls: 0 makes a platform, 0 puts it at x 0, 0.009 gives it a heart, 0 puts the heart at its left end, 0.99 makes nothing more)', async () => {
    const {startButton, canvas, theme} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: A_HEART_AT_THE_LEFT_END_OF_A_PLATFORM_AT_X_0,
    });
    startButton.click();
    jest.advanceTimersByTime(
      PLATFORM_TICK_MS +
        TICKS_FOR_A_PLATFORM_TO_RISE_OVER_THE_TOP * GAME_TICK_MS,
    );

    nextFrame();

    expect(drawnHearts(canvas, theme)).toEqual([]);
  });

  it('gives the ball a fourth life when it falls onto the heart, and is gone (rolls: 0 makes a platform, 0.5 puts it at x 100, 0 gives it a heart, 0.5 puts the heart in its middle, 0.99 makes nothing more)', async () => {
    const {startButton, canvas, theme, lives} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: A_HEART_UNDER_THE_BALL,
    });
    startButton.click();

    waitUntil(() => lives() !== '3');
    nextFrame();

    expect(lives()).toBe('4');
    expect(drawnHearts(canvas, theme)).toEqual([]);
  });

  it('gives no life above the most lives of the config: at 3 of at most 3, the heart is used up and the lives stay 3', async () => {
    const {startButton, canvas, theme, lives} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: A_HEART_UNDER_THE_BALL,
      config: {
        highScores: TEST_CONFIG.highScores,
        items: TEST_CONFIG.items,
        platformBreakScore: TEST_CONFIG.platformBreakScore,
        crackedBreakScore: TEST_CONFIG.crackedBreakScore,
        lives: {start: 3, max: 3},
        respawn: {passThroughMs: 500},
        motion: aMotion({platformRiseSpeed: 150, gravity: 250}),
        spawning: givenOnlyBasicPlatforms({
          chance: 0.5,
          friction: 0,
          bounce: 0.25,
          topSpeedShare: 1,
          cornerKick: 25,
          items: {life: 0.01},
        }),
      },
    });
    startButton.click();

    waitUntil(() => drawnHearts(canvas, theme).length > 0);
    waitUntil(() => drawnHearts(canvas, theme).length === 0);

    expect(lives()).toBe('3');
  });
});

describe('pausing a game', () => {
  // From x = 50 the platform rises clear of the ball, which falls at x = 150.
  const ONE_PLATFORM_AT_X_50 = [0, 0.25, 0.99];
  const LONG_PAUSE_MS = 2000;

  type PauseScreen = {
    element: HTMLElement;
    score: () => string;
    resumeButton: () => HTMLElement;
    quitButton: () => HTMLElement;
  };

  function thePauseScreen(): PauseScreen {
    const element = elementById('pause', HTMLElement);
    return {
      element,
      score: () => element.querySelector('.pause-score')?.textContent ?? '',
      resumeButton: () => within(element).getByRole('button', {name: 'Resume'}),
      quitButton: () => within(element).getByRole('button', {name: 'Quit'}),
    };
  }

  function pressEscape(): void {
    window.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'}));
  }

  async function givenARunningGame(
    randomNumbers = NO_PLATFORMS,
  ): Promise<GamePage> {
    const page = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers,
    });
    page.startButton.click();
    jest.advanceTimersByTime(10 * GAME_TICK_MS);
    return page;
  }

  it('shows no pause screen before Escape is pressed', async () => {
    await givenARunningGame();

    expect(thePauseScreen().element.hidden).toBe(true);
  });

  it('opens the pause screen with the score on Escape, with Resume selected', async () => {
    const {score} = await givenARunningGame();
    const pause = thePauseScreen();

    pressEscape();

    expect(pause.element.hidden).toBe(false);
    expect(pause.score()).toBe(score());
    expect(document.activeElement).toBe(pause.resumeButton());
  });

  it('holds the ball, the platforms and the score still while paused', async () => {
    const {drawnBall, drawnPlatforms, score} =
      await givenARunningGame(ONE_PLATFORM_AT_X_50);
    jest.advanceTimersByTime(PLATFORM_TICK_MS);
    pressEscape();
    nextFrame();
    const before = {
      ball: drawnBall(),
      platforms: drawnPlatforms(),
      score: score(),
    };

    jest.advanceTimersByTime(LONG_PAUSE_MS);

    expect(before.platforms).toHaveLength(1);
    expect({
      ball: drawnBall(),
      platforms: drawnPlatforms(),
      score: score(),
    }).toEqual(before);
  });

  it('holds the board still while paused, also when the pause comes halfway between two ticks, and goes on scrolling the stars', async () => {
    frameMs = GAME_TICK_MS / 2;
    const {drawnBall, drawnPlatforms, drawnStars} =
      await givenARunningGame(ONE_PLATFORM_AT_X_50);
    jest.advanceTimersByTime(PLATFORM_TICK_MS + GAME_TICK_MS / 2);
    pressEscape();
    nextFrame();
    const before = {
      ball: drawnBall(),
      platforms: drawnPlatforms(),
      stars: drawnStars(),
    };

    jest.advanceTimersByTime(LONG_PAUSE_MS);

    expect(before.platforms).toHaveLength(1);
    expect({ball: drawnBall(), platforms: drawnPlatforms()}).toEqual({
      ball: before.ball,
      platforms: before.platforms,
    });
    expect(drawnStars().near).toBeLessThan(before.stars.near);
  });

  it('does not make up the time of a pause: the frame after it runs one tick, the 11th, so 0.1 · 11 · 12 / 2 = 6.6 px have been fallen', async () => {
    const {score} = await givenARunningGame();
    pressEscape();
    jest.advanceTimersByTime(LONG_PAUSE_MS);

    pressEscape();
    nextFrame();

    expect(score()).toBe('6');
  });

  it('goes on with the game on Escape again, focusing the canvas', async () => {
    const {canvas, drawnBall} = await givenARunningGame();
    pressEscape();
    nextFrame();
    const before = drawnBall().y;

    pressEscape();
    jest.advanceTimersByTime(FOUR_TICKS_MS);

    expect(thePauseScreen().element.hidden).toBe(true);
    expect(document.activeElement).toBe(canvas);
    expect(drawnBall().y).toBeGreaterThan(before);
  });

  it('goes on with the game when Resume is clicked', async () => {
    const {drawnBall} = await givenARunningGame();
    pressEscape();
    nextFrame();
    const before = drawnBall().y;

    thePauseScreen().resumeButton().click();
    jest.advanceTimersByTime(FOUR_TICKS_MS);

    expect(thePauseScreen().element.hidden).toBe(true);
    expect(drawnBall().y).toBeGreaterThan(before);
  });

  it('ends the game when Quit is clicked, showing Game Over with the score of the pause', async () => {
    const {menu, gameOverMessage, finalScore, score} =
      await givenARunningGame();
    pressEscape();
    const scoreAtThePause = score();

    thePauseScreen().quitButton().click();

    expect(thePauseScreen().element.hidden).toBe(true);
    expect(menu.hidden).toBe(false);
    expect(gameOverMessage.hidden).toBe(false);
    expect(finalScore()).toBe(scoreAtThePause);
  });

  it('lets a new game start after Quit', async () => {
    const {startButton, lives} = await givenARunningGame();
    pressEscape();
    thePauseScreen().quitButton().click();

    startButton.click();

    expect(lives()).toBe('3');
    expect(thePauseScreen().element.hidden).toBe(true);
  });

  it('does not open on Escape after game over', async () => {
    const {menu} = await givenARunningGame();
    jest.advanceTimersByTime(3 * ONE_FALL_TO_THE_BOTTOM_MS);

    pressEscape();

    expect(menu.hidden).toBe(false);
    expect(thePauseScreen().element.hidden).toBe(true);
  });

  it('does not open on Escape before the first game', async () => {
    await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });

    pressEscape();

    expect(thePauseScreen().element.hidden).toBe(true);
  });

  it('ignores the arrow keys for steering while paused', async () => {
    const {drawnBall} = await givenARunningGame();
    pressEscape();

    press(KEY_RIGHT);
    pressEscape();
    jest.advanceTimersByTime(FOUR_TICKS_MS);

    expect(drawnBall().x).toBe(150);
  });

  it('lets go of the steering, so the ball slides to a stop within 4 ticks when the game goes on instead of drifting on', async () => {
    const {drawnBall} = await givenARunningGame();
    press(KEY_RIGHT);
    jest.advanceTimersByTime(FOUR_TICKS_MS);
    pressEscape();
    nextFrame();
    pressEscape();
    jest.advanceTimersByTime(FOUR_TICKS_MS);
    const before = drawnBall().x;

    jest.advanceTimersByTime(FOUR_TICKS_MS);

    expect(drawnBall().x).toBe(before);
  });

  it('ignores the touch arrows for steering while paused', async () => {
    const {drawnBall} = await givenARunningGame();
    pressEscape();

    hold('Right');
    pressEscape();
    jest.advanceTimersByTime(FOUR_TICKS_MS);

    expect(drawnBall().x).toBe(150);
  });

  it('shows the mouse cursor while paused and hides it again when the game goes on', async () => {
    await givenARunningGame();

    pressEscape();
    const shownWhilePaused =
      !document.body.classList.contains(CURSOR_HIDDEN_CLASS);
    pressEscape();

    expect(shownWhilePaused).toBe(true);
    expect(document.body.classList.contains(CURSOR_HIDDEN_CLASS)).toBe(true);
  });

  it('opens by itself when the page is hidden', async () => {
    const {score} = await givenARunningGame();
    jest.spyOn(document, 'hidden', 'get').mockReturnValue(true);

    document.dispatchEvent(new Event('visibilitychange'));

    expect(thePauseScreen().element.hidden).toBe(false);
    expect(thePauseScreen().score()).toBe(score());
  });

  it('opens by itself when the window loses the focus while the page stays visible', async () => {
    await givenARunningGame();

    window.dispatchEvent(new Event('blur'));

    expect(thePauseScreen().element.hidden).toBe(false);
  });

  it('does not open when the page is shown again', async () => {
    await givenARunningGame();
    jest.spyOn(document, 'hidden', 'get').mockReturnValue(false);

    document.dispatchEvent(new Event('visibilitychange'));

    expect(thePauseScreen().element.hidden).toBe(true);
  });
});

describe('the touch Pause button', () => {
  // A hidden button has no accessible name, so getByRole could not find it by its name.
  function thePauseButton(): HTMLElement {
    return within(elementById('controls', HTMLElement)).getByLabelText('Pause');
  }

  it('is hidden before the first game', async () => {
    await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });

    expect(thePauseButton().hidden).toBe(true);
  });

  it('shows while a game runs and pauses it when tapped, hiding itself', async () => {
    const {startButton} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    startButton.click();
    const shownInTheGame = !thePauseButton().hidden;

    thePauseButton().click();

    expect(shownInTheGame).toBe(true);
    expect(elementById('pause', HTMLElement).hidden).toBe(false);
    expect(thePauseButton().hidden).toBe(true);
  });

  it('shows again when the game goes on', async () => {
    const {startButton} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    startButton.click();
    thePauseButton().click();

    within(elementById('pause', HTMLElement))
      .getByRole('button', {name: 'Resume'})
      .click();

    expect(thePauseButton().hidden).toBe(false);
  });

  it('hides at game over', async () => {
    const {startButton} = await givenTheGamePage({
      screen: SCREEN_1024_BY_600,
      randomNumbers: NO_PLATFORMS,
    });
    startButton.click();

    jest.advanceTimersByTime(3 * ONE_FALL_TO_THE_BOTTOM_MS);

    expect(thePauseButton().hidden).toBe(true);
  });
});
