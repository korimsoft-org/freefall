import {GameHud, HUD_ROLL_MS, LIFE_BLINK_MS} from './hud';
import {givenTheme} from '../test/fixtures/fixtures';
import {GAME_LAYOUT} from '../test/fixtures/layout';
import {ballSvg} from '../ball/ball-pixels';
import type {Theme} from '../theme/theme';
import {PowerUpKind} from '../power-up/power-up-kind';

type HudPage = {
  hud: GameHud;
  score: () => string;
  balls: () => HTMLElement[];
  blinking: () => boolean[];
};

function givenAHud(): HudPage {
  document.body.innerHTML = '';
  const hud = document.createElement('game-hud') as GameHud;
  document.body.append(hud);
  const balls = () =>
    Array.from(hud.querySelectorAll<HTMLElement>('.lives .life'));
  return {
    hud,
    score: () => hud.querySelector('.score-counter')?.textContent ?? '',
    balls,
    blinking: () => balls().map(ball => ball.classList.contains('life-lost')),
  };
}

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.clearAllTimers();
  jest.useRealTimers();
});

describe('GameHud', () => {
  it('shows no score and no balls before the first game', () => {
    const {hud, balls} = givenAHud();

    expect(hud).toBeInstanceOf(GameHud);
    expect(hud.textContent).not.toContain('SCORE');
    expect(balls()).toHaveLength(0);
  });

  it('shows the score once a game shows its stats', () => {
    const {hud, score} = givenAHud();

    hud.show({lives: 3, score: 0});

    expect(hud.textContent).toContain('SCORE');
    expect(score()).toBe('0');
  });

  it('rolls in from the top, taking 300 ms', () => {
    const {hud} = givenAHud();
    hud.hidden = true;

    hud.rollIn();

    expect(hud.hidden).toBe(false);
    expect(hud.classList.contains('rolling-in')).toBe(true);
    expect(hud.style.animationDuration).toBe('300ms');
  });

  it('sits right below the 8 units tall top spikes', () => {
    const {hud} = givenAHud();

    expect(hud.style.top).toBe('8px');
  });

  it('rolls out, keeping the score and the blinking last ball until it is out of sight', () => {
    const {hud, score, blinking} = givenAHud();
    hud.rollIn();
    hud.show({lives: 1, score: 120});
    hud.show({lives: 0, score: 120});

    hud.rollOut();

    expect(hud.classList.contains('rolling-out')).toBe(true);
    expect(score()).toBe('120');
    expect(blinking()).toEqual([true]);
    jest.advanceTimersByTime(HUD_ROLL_MS - 1);
    expect(hud.hidden).toBe(false);

    jest.advanceTimersByTime(1);
    expect(hud.hidden).toBe(true);
    expect(hud.textContent).not.toContain('SCORE');
    expect(hud.classList.contains('rolling-out')).toBe(false);
  });

  it('stays in when it rolls in again before it is out', () => {
    const {hud} = givenAHud();
    hud.rollIn();
    hud.show({lives: 0, score: 120});
    hud.rollOut();

    hud.rollIn();
    hud.show({lives: 3, score: 0});
    jest.advanceTimersByTime(HUD_ROLL_MS);

    expect(hud.hidden).toBe(false);
    expect(hud.classList.contains('rolling-in')).toBe(true);
    expect(hud.textContent).toContain('SCORE');
  });

  it('shows the score again for the next game', () => {
    const {hud, score} = givenAHud();
    hud.show({lives: 0, score: 120});
    hud.rollOut();
    jest.advanceTimersByTime(HUD_ROLL_MS);

    hud.rollIn();
    hud.show({lives: 3, score: 0});

    expect(score()).toBe('0');
  });

  it('shows the score in whole points', () => {
    const {hud, score} = givenAHud();

    hud.show({lives: 3, score: 41.9});

    expect(score()).toBe('41');
  });

  it('shows one ball per life', () => {
    const {hud, balls, blinking} = givenAHud();

    hud.show({lives: 3, score: 0});

    expect(balls()).toHaveLength(3);
    expect(blinking()).toEqual([false, false, false]);
  });

  it.each([12, 16])(
    'draws each %d px life as the shaded ball, as many art pixels across, in the colours of the theme',
    (size: number) => {
      const {hud, balls} = givenAHud();
      const theme: Theme = givenTheme();
      const expected: HTMLSpanElement = document.createElement('span');
      expected.innerHTML = ballSvg(size, theme);
      hud.useTheme(theme, size);

      hud.show({lives: 3, score: 0});

      expect(balls().map((ball: HTMLElement) => ball.innerHTML)).toEqual([
        expected.innerHTML,
        expected.innerHTML,
        expected.innerHTML,
      ]);
    },
  );

  it('draws the same ball for the lives of the next game', () => {
    const {hud, balls} = givenAHud();
    hud.useTheme(givenTheme(), GAME_LAYOUT.lifeBall);
    hud.show({lives: 3, score: 0});
    const firstGame = balls()[0].innerHTML;

    hud.show({lives: 0, score: 0});
    jest.advanceTimersByTime(LIFE_BLINK_MS);
    hud.show({lives: 3, score: 0});

    expect(balls().map(ball => ball.innerHTML)).toEqual([
      firstGame,
      firstGame,
      firstGame,
    ]);
  });

  it('blinks the leftmost ball when a life is lost', () => {
    const {hud, blinking} = givenAHud();
    hud.show({lives: 3, score: 0});

    hud.show({lives: 2, score: 0});

    expect(blinking()).toEqual([true, false, false]);
  });

  it('blinks the lost ball three times, 300 ms each', () => {
    const {hud, balls} = givenAHud();
    hud.show({lives: 3, score: 0});

    hud.show({lives: 2, score: 0});

    expect(balls()[0].style.animationDuration).toBe('300ms');
    expect(balls()[0].style.animationIterationCount).toBe('3');
    expect(LIFE_BLINK_MS).toBe(900);
  });

  it('removes the blinking ball once it has blinked', () => {
    const {hud, balls, blinking} = givenAHud();
    hud.show({lives: 3, score: 0});
    hud.show({lives: 2, score: 0});

    jest.advanceTimersByTime(LIFE_BLINK_MS - 1);
    expect(balls()).toHaveLength(3);

    jest.advanceTimersByTime(1);
    expect(blinking()).toEqual([false, false]);
  });

  it('leaves the balls alone when only the score changes', () => {
    const {hud, balls, blinking} = givenAHud();
    hud.show({lives: 3, score: 0});
    const ballsBefore = balls();

    hud.show({lives: 3, score: 10});

    expect(balls()).toEqual(ballsBefore);
    expect(blinking()).toEqual([false, false, false]);
  });

  it('blinks the next ball to the right when another life is lost during a blink', () => {
    const {hud, balls, blinking} = givenAHud();
    hud.show({lives: 3, score: 0});
    hud.show({lives: 2, score: 0});

    hud.show({lives: 1, score: 0});

    expect(blinking()).toEqual([true, true, false]);
    jest.advanceTimersByTime(LIFE_BLINK_MS);
    expect(balls()).toHaveLength(1);
  });

  it('shows a full row of plain balls when a new game starts during a blink', () => {
    const {hud, balls, blinking} = givenAHud();
    hud.show({lives: 3, score: 0});
    hud.show({lives: 2, score: 0});

    hud.show({lives: 3, score: 0});
    jest.advanceTimersByTime(LIFE_BLINK_MS);

    expect(balls()).toHaveLength(3);
    expect(blinking()).toEqual([false, false, false]);
  });

  it('shows the row of a fresh HUD again, with no lit marker comments left of the removed balls (lit-html 3.3.1 to 3.3.3 leave one each without patches/lit-html@3.3.3.patch)', () => {
    const rowContents = (hud: GameHud): string[] =>
      Array.from(hud.querySelector('.lives')?.childNodes ?? [])
        .filter(
          node => node.nodeType !== Node.TEXT_NODE || node.textContent?.trim(),
        )
        .map(node => {
          if (node.nodeType === Node.COMMENT_NODE) {
            return 'lit marker';
          }
          return node instanceof HTMLElement &&
            node.classList.contains('life-lost')
            ? 'blinking ball'
            : 'ball';
        });
    const {hud: freshHud} = givenAHud();
    freshHud.show({lives: 3, score: 0});
    const freshRow: string[] = rowContents(freshHud);
    const {hud} = givenAHud();

    for (let game = 0; game < 5; game++) {
      hud.show({lives: 3, score: 0});
      hud.show({lives: 1, score: 0});
      jest.advanceTimersByTime(LIFE_BLINK_MS);
    }
    hud.show({lives: 3, score: 0});

    expect(freshRow.filter(kind => kind === 'ball')).toHaveLength(3);
    expect(rowContents(hud)).toEqual(freshRow);
  });

  describe('with a power-up line 60 px wide', () => {
    function givenAHudWithAPowerUpLine(): HudPage & {
      line: (kind: PowerUpKind) => HTMLElement | null;
      lineKinds: () => string[];
    } {
      const page: HudPage = givenAHud();
      page.hud.usePowerUpLine(GAME_LAYOUT.powerUpLine);
      return {
        ...page,
        line: kind =>
          page.hud.querySelector<HTMLElement>(
            `.power-up-${kind} .power-up-left`,
          ),
        lineKinds: () =>
          Array.from(page.hud.querySelectorAll('.power-ups > .power-up')).map(
            line => line.className,
          ),
      };
    }

    it('shows no line while no power-up is on', () => {
      const {lineKinds} = givenAHudWithAPowerUpLine();

      expect(lineKinds()).toEqual([]);
    });

    it.each([
      [1, '60px'],
      [0.5, '30px'],
      [0.01, '1px'],
    ])(
      'shows what is left of the fire, a share of %p, as a line of %s, rounded up to whole pixels',
      (share: number, width: string) => {
        const {hud, line} = givenAHudWithAPowerUpLine();

        hud.showPowerUp(PowerUpKind.Fire, share);

        expect(line(PowerUpKind.Fire)?.style.width).toBe(width);
      },
    );

    it('shows a line for each power-up that is on, the fire above the wormhole, each with its own width', () => {
      const {hud, line, lineKinds} = givenAHudWithAPowerUpLine();

      hud.showPowerUp(PowerUpKind.Wormhole, 0.25);
      hud.showPowerUp(PowerUpKind.Fire, 0.5);

      expect(lineKinds()).toEqual([
        'power-up power-up-fire',
        'power-up power-up-wormhole',
      ]);
      expect([
        line(PowerUpKind.Fire)?.style.width,
        line(PowerUpKind.Wormhole)?.style.width,
      ]).toEqual(['30px', '15px']);
    });

    it('takes a line away once nothing is left of its power-up, and keeps the other', () => {
      const {hud, lineKinds} = givenAHudWithAPowerUpLine();
      hud.showPowerUp(PowerUpKind.Fire, 0.5);
      hud.showPowerUp(PowerUpKind.Wormhole, 0.5);

      hud.showPowerUp(PowerUpKind.Fire, 0);

      expect(lineKinds()).toEqual(['power-up power-up-wormhole']);
    });

    it('takes every line away when it rolls out', () => {
      const {hud, lineKinds} = givenAHudWithAPowerUpLine();
      hud.rollIn();
      hud.showPowerUp(PowerUpKind.Fire, 0.5);
      hud.showPowerUp(PowerUpKind.Wormhole, 0.5);

      hud.rollOut();
      jest.advanceTimersByTime(HUD_ROLL_MS);

      expect(lineKinds()).toEqual([]);
    });

    it('shows the lines between the score and the lives', () => {
      const {hud} = givenAHudWithAPowerUpLine();
      hud.show({lives: 2, score: 10});

      hud.showPowerUp(PowerUpKind.Fire, 1);

      expect(Array.from(hud.children).map(child => child.className)).toEqual([
        'score',
        'power-ups',
        'lives',
      ]);
    });
  });
});
