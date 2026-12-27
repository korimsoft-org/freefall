import {Renderer} from './renderer/renderer';
import {GAME_CONFIG} from './game/game-config';
import {ABOUT_LICENSES_EVENT} from './about/about';
import {
  MENU_ABOUT_EVENT,
  MENU_HIGH_SCORES_EVENT,
  MENU_SETTINGS_EVENT,
  MENU_START_EVENT,
} from './menu/menu';
import {
  CONTROLS_PAUSE_EVENT,
  CONTROLS_STEER_EVENT,
  SteerDirection,
} from './controls/controls';
import {clickedControl} from './game-screen/game-screen';
import {
  PAUSE_QUIT_EVENT,
  PAUSE_RESUME_EVENT,
  PAUSE_SETTINGS_EVENT,
} from './pause/pause';
import {keepBoardFitted} from './board-fit/board-fit';
import {type Page, renderPage} from './page/page';
import {readTheme, type Theme} from './theme/theme';
import {type Layout, readLayout} from './layout/layout';
import {createSprites, type Sprites} from './renderer/sprites';
import {Starfield} from './starfield/starfield';
import {HUD_ROLL_MS} from './hud/hud';
import {WELCOME_DONE_EVENT, WELCOME_SKIPPED_EVENT} from './welcome/welcome';
import {MouseCursor} from './mouse-cursor/mouse-cursor';
import {
  createGame,
  Game,
  GAME_LOOP_PERIOD,
  GameStats,
  GENERATOR_TICKS,
  MAX_CATCH_UP_TICKS,
} from './game/game';
import {FixedStepClock} from './game-loop/fixed-step-clock';
import {startFrameLoop} from './game-loop/frame-loop';
import {toMotionPerTick} from './game/motion-per-tick';
import {
  SETTINGS_EFFECTS_EVENT,
  SETTINGS_EFFECTS_PREVIEW_EVENT,
} from './settings/settings';
import {
  type EffectsSettings,
  SoundEffect,
  SoundEffects,
} from './sound/sound-effects';
import bounceUrl from '../resources/sounds/bounce.wav';
import lifeLostUrl from '../resources/sounds/life-lost.wav';
import heartUrl from '../resources/sounds/heart.wav';
import glassBreakUrl from '../resources/sounds/glass-break.wav';
import gooUrl from '../resources/sounds/goo.wav';
import iceScrapeUrl from '../resources/sounds/ice-scrape.wav';
import fireballUrl from '../resources/sounds/fireball.wav';
import explosionUrl from '../resources/sounds/explosion.wav';
import wormholeUrl from '../resources/sounds/wormhole.wav';
import spikesBackUrl from '../resources/sounds/spikes-back.wav';
import whooshUrl from '../resources/sounds/whoosh.wav';
import {ItemKind} from './item/item';
import {PlatformKind} from './platform/platform-kind';
import {loadHighScores, saveHighScores} from './high-scores/high-score-store';
import type {HighScoreTable} from './high-scores/high-score-table';
import {HIGH_SCORES_SAVED_EVENT} from './high-scores/high-scores';

const KEY_DIRECTIONS: Partial<Record<string, SteerDirection>> = {
  ArrowLeft: SteerDirection.left,
  ArrowRight: SteerDirection.right,
};
const PAUSE_KEY = 'Escape';
const PICKUP_SOUNDS: Record<ItemKind, SoundEffect> = {
  [ItemKind.Life]: SoundEffect.HeartPicked,
  [ItemKind.Fireball]: SoundEffect.FireballPicked,
  [ItemKind.Wormhole]: SoundEffect.WormholePicked,
};
const LANDING_SOUNDS: Record<PlatformKind, SoundEffect> = {
  [PlatformKind.Basic]: SoundEffect.Bounce,
  [PlatformKind.Glass]: SoundEffect.Bounce,
  [PlatformKind.Sticky]: SoundEffect.Goo,
  [PlatformKind.Ice]: SoundEffect.IceScrape,
};

type View = Page & {
  theme: Theme;
  layout: Layout;
};

const initView = (): View => {
  // The colours of theme.css, read once.
  const theme = readTheme();
  const layout = readLayout();
  const view = {...renderPage(document.body), theme, layout};
  view.hud.useTheme(theme, layout.lifeBall);
  view.hud.usePowerUpLine(layout.powerUpLine);
  view.controls.useTheme(theme);
  // In step with the HUD, which rolls in and out at the same time.
  view.spikes.setUp({
    theme,
    boardWidth: layout.board.width,
    moveMs: HUD_ROLL_MS,
  });
  keepBoardFitted(view, theme, layout);
  return view;
};

class Application {
  view: View;
  sprites: Sprites;
  renderer: Renderer;
  mouseCursor = new MouseCursor(document.body);
  sounds = new SoundEffects({
    [SoundEffect.Bounce]: bounceUrl,
    [SoundEffect.LifeLost]: lifeLostUrl,
    [SoundEffect.HeartPicked]: heartUrl,
    [SoundEffect.GlassBroke]: glassBreakUrl,
    [SoundEffect.Goo]: gooUrl,
    [SoundEffect.IceScrape]: iceScrapeUrl,
    [SoundEffect.FireballPicked]: fireballUrl,
    [SoundEffect.Explosion]: explosionUrl,
    [SoundEffect.WormholePicked]: wormholeUrl,
    [SoundEffect.SpikesBack]: spikesBackUrl,
    [SoundEffect.BallWarped]: whooshUrl,
  });
  highScores: HighScoreTable = loadHighScores(GAME_CONFIG.highScores);
  game?: Game;
  readonly heldArrows = new Set<SteerDirection>();
  paused = false;
  starClock: FixedStepClock;
  gameClock?: FixedStepClock;

  constructor(view: View) {
    this.view = view;

    // Drawn once for every game, so a frame only copies images.
    this.sprites = createSprites(view.theme, view.layout.board);
    // The stars scroll behind the menu too, so they outlive every game.
    const starfield = new Starfield(
      view.layout.board.height,
      toMotionPerTick(GAME_CONFIG.motion, GAME_LOOP_PERIOD).platformSpeed,
    );
    this.renderer = new Renderer(view.canvas, starfield, this.sprites);
    this.starClock = fixedStepClock(() => starfield.move());
    this.renderer.draw({stars: 0, game: 0});
    startFrameLoop(elapsedMs => this.frame(elapsedMs));

    this.view.menu.addEventListener(MENU_START_EVENT, () => this.startClick());
    this.view.menu.addEventListener(MENU_HIGH_SCORES_EVENT, event => {
      this.view.highScores.open(clickedControl(event), this.highScores);
    });
    this.view.highScores.addEventListener(HIGH_SCORES_SAVED_EVENT, event => {
      this.highScores = (event as CustomEvent<HighScoreTable>).detail;
      saveHighScores(this.highScores);
    });
    this.view.menu.addEventListener(MENU_SETTINGS_EVENT, event =>
      this.openSettings(event),
    );
    this.view.menu.addEventListener(MENU_ABOUT_EVENT, event => {
      this.view.about.open(clickedControl(event));
    });
    this.view.about.addEventListener(ABOUT_LICENSES_EVENT, event => {
      this.view.licenses.open(clickedControl(event));
    });
    this.view.controls.addEventListener(CONTROLS_STEER_EVENT, event => {
      if (this.game && !this.paused) {
        this.steer((event as CustomEvent<SteerDirection>).detail, this.game);
      }
    });
    this.view.controls.addEventListener(CONTROLS_PAUSE_EVENT, () =>
      this.pause(),
    );
    this.view.pause.addEventListener(PAUSE_RESUME_EVENT, () => this.resume());
    this.view.pause.addEventListener(PAUSE_SETTINGS_EVENT, event =>
      this.openSettings(event),
    );
    this.view.pause.addEventListener(PAUSE_QUIT_EVENT, () => this.quit());
    // A window without the focus is not told when a held arrow key is let go.
    window.addEventListener('blur', () => this.pause());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pause();
      }
    });

    this.view.settings.addEventListener(SETTINGS_EFFECTS_EVENT, event => {
      this.sounds.configure((event as CustomEvent<EffectsSettings>).detail);
    });
    this.view.settings.addEventListener(SETTINGS_EFFECTS_PREVIEW_EVENT, () => {
      this.sounds.resume();
      this.sounds.play(SoundEffect.Bounce);
    });
    void this.sounds.load();

    this.view.welcome.addEventListener(WELCOME_DONE_EVENT, () =>
      this.view.menu.slideIn(),
    );
    this.view.welcome.addEventListener(WELCOME_SKIPPED_EVENT, () =>
      this.view.menu.showButtons(),
    );
    this.view.welcome.play(this.view.board.getBoundingClientRect().width);
  }

  frame(elapsedMs: number): void {
    this.starClock.advance(elapsedMs);
    // Not advanced while paused, so the paused time is never made up and the board stays still.
    if (this.game?.running && !this.paused) {
      this.gameClock?.advance(elapsedMs);
    }
    this.renderer.draw({
      stars: this.starClock.shareBetweenTicks,
      game: this.gameClock?.shareBetweenTicks ?? 0,
    });
  }

  openSettings(event: Event): void {
    this.view.settings.open(clickedControl(event));
  }

  startClick(): void {
    this.view.menu.hide();
    this.mouseCursor.startAutoHide();

    this.view.canvas.focus();

    const game: Game = createGame(
      this.view.layout.board,
      GAME_CONFIG,
      Math.random,
    );

    window.onkeydown = e => {
      if (e.key === PAUSE_KEY) {
        this.togglePause();
      } else if (!this.paused && !e.repeat) {
        const direction: SteerDirection | undefined = KEY_DIRECTIONS[e.key];
        if (direction) {
          this.heldArrows.add(direction);
          this.steer(direction, game);
        }
      }
    };
    window.onkeyup = e => {
      const direction: SteerDirection | undefined = KEY_DIRECTIONS[e.key];
      if (direction && this.heldArrows.delete(direction)) {
        this.steer([...this.heldArrows].at(-1) ?? SteerDirection.none, game);
      }
    };

    game.gameStatsChanged = gameStats => this.view.hud.show(gameStats);
    game.powerUpChanged = (kind, remainingShare) =>
      this.view.hud.showPowerUp(kind, remainingShare);
    game.wormholeOpened = () => this.view.spikes.retract();
    game.wormholeClosed = () => {
      this.view.spikes.grow();
      this.sounds.play(SoundEffect.SpikesBack);
    };
    game.ballWarpedListener = () => this.sounds.play(SoundEffect.BallWarped);
    this.sounds.resume();
    game.lifeLostListener = () => this.sounds.play(SoundEffect.LifeLost);
    game.itemPickedUpListener = kind => this.sounds.play(PICKUP_SOUNDS[kind]);
    game.platformBrokeListener = () => this.sounds.play(SoundEffect.GlassBroke);
    game.platformExplodedListener = () =>
      this.sounds.play(SoundEffect.Explosion);
    game.platformLandedListener = kind =>
      this.sounds.play(LANDING_SOUNDS[kind]);
    game.gameStarted(() => this.gameOver(game.gameStats));
    this.view.hud.rollIn();
    this.view.spikes.grow();
    this.view.controls.showPause();

    this.game = game;
    this.renderer.show(game);
    this.gameClock = fixedStepClock(tick => this.tick(game, tick));
  }

  // A frame may hold several ticks; the game can end in one of them.
  tick(game: Game, tick: number): void {
    if (!game.running) {
      return;
    }
    game.onGameLoopTick();
    if (tick % GENERATOR_TICKS === 0) {
      game.onGeneratorLoopTick();
    }
  }

  togglePause(): void {
    if (this.paused) {
      this.resume();
    } else {
      this.pause();
    }
  }

  pause(): void {
    if (!this.game?.running || this.paused) {
      return;
    }
    this.paused = true;
    this.heldArrows.clear();
    this.game.ball.stopHorizontal();
    this.mouseCursor.stopAutoHide();
    this.view.controls.hidePause();
    this.view.pause.show(this.game.gameStats.score);
  }

  resume(): void {
    if (!this.game || !this.paused) {
      return;
    }
    this.paused = false;
    this.view.pause.hide();
    this.mouseCursor.startAutoHide();
    this.view.controls.showPause();
    this.view.canvas.focus();
  }

  quit(): void {
    if (!this.game || !this.paused) {
      return;
    }
    this.paused = false;
    this.view.pause.hide();
    this.game.running = false;
    this.gameOver(this.game.gameStats);
  }

  gameOver(gameStats: GameStats): void {
    this.gameClock = undefined;
    this.view.controls.hidePause();
    this.renderer.clear();
    this.view.hud.rollOut();
    this.view.spikes.retract();
    this.mouseCursor.stopAutoHide();
    window.onkeydown = null;
    window.onkeyup = null;
    this.heldArrows.clear();
    this.view.menu.showGameOver(gameStats.score);
    this.offerHighScore(Math.floor(gameStats.score));
  }

  offerHighScore(score: number): void {
    const rank: number | undefined = this.highScores.findRankOfScore(score);
    if (rank !== undefined) {
      this.view.highScores.openNewHighScore(this.view.menu.start, {
        table: this.highScores,
        rank,
        score,
      });
    }
  }

  steer(direction: SteerDirection, game: Game): void {
    if (direction === SteerDirection.none) {
      game.ball.stopHorizontal();
    } else if (game.running) {
      if (direction === SteerDirection.left) {
        game.ball.goLeft();
      } else {
        game.ball.goRight();
      }
    }
  }
}

function fixedStepClock(onClockTick: (tick: number) => void): FixedStepClock {
  return new FixedStepClock({
    stepMs: GAME_LOOP_PERIOD,
    maxCatchUpMs: MAX_CATCH_UP_TICKS * GAME_LOOP_PERIOD,
    onClockTick,
  });
}

new Application(initView());
