import {createSprites} from './sprites';
import {givenTheme} from '../test/fixtures/fixtures';
import {GAME_LAYOUT} from '../test/fixtures/layout';
import {aSize} from '../geometry/size';

afterEach(() => {
  jest.restoreAllMocks();
});

const size = (canvas: HTMLCanvasElement) => [canvas.width, canvas.height];

describe('createSprites', () => {
  it('makes one canvas for each image, at its size in art pixels: 4 frames of the glass platform, 16 dissolve frames of each of the 7 platform pictures, 3 kinds of shard, 16 roll frames of the ball and of each of the 2 burning balls, 2 flicker frames of 4 flame-trace puffs, 4 kinds of explosion chunk, 2 frames of the wormhole gate line and its 2 kinds of particle among them', () => {
    const createElement = jest.spyOn(document, 'createElement');

    const sprites = createSprites(givenTheme(), GAME_LAYOUT.board);

    expect(
      createElement.mock.calls.filter(([tag]) => tag === 'canvas'),
    ).toHaveLength(192);
    expect(size(sprites.backdrop)).toEqual([300, 500]);
    expect(sprites.ball.rolling.map(size)).toEqual(Array(16).fill([20, 20]));
    expect(sprites.ball.burning.map(frames => frames.map(size))).toEqual(
      Array(2).fill(Array(16).fill([20, 20])),
    );
    expect(sprites.ball.trace.map(frame => frame.map(size))).toEqual(
      Array(2).fill([
        [7, 7],
        [5, 5],
        [3, 3],
        [2, 2],
      ]),
    );
    expect(size(sprites.platform.canvas)).toEqual([100, 10]);
    expect(size(sprites.stickyPlatform.canvas)).toEqual([100, 10]);
    expect(size(sprites.icePlatform.canvas)).toEqual([100, 10]);
    expect(sprites.glassPlatform.frames.map(size)).toEqual(
      Array(4).fill([100, 10]),
    );
    expect(sprites.glassShards.variants.map(size)).toEqual([
      [2, 2],
      [3, 1],
      [2, 3],
    ]);
    expect(size(sprites.life.canvas)).toEqual([18, 16]);
    expect(size(sprites.fireball.canvas)).toEqual([11, 15]);
    expect(size(sprites.wormhole.canvas)).toEqual([13, 13]);
    expect(sprites.wormholeGates.lineFrames.map(size)).toEqual([
      [300, 5],
      [300, 5],
    ]);
    expect(sprites.wormholeGates.particles.map(size)).toEqual([
      [3, 3],
      [2, 2],
    ]);
    expect(sprites.explosion.variants.map(size)).toEqual([
      [2, 2],
      [3, 1],
      [3, 3],
      [2, 2],
    ]);
    expect([
      size(sprites.starLayers.far),
      size(sprites.starLayers.near),
    ]).toEqual([
      [300, 500],
      [300, 500],
    ]);
  });

  it('makes the backdrop and the star layers one pixel per art pixel of the board it is given', () => {
    const sprites = createSprites(givenTheme(), aSize(320, 480));

    expect(size(sprites.backdrop)).toEqual([320, 480]);
    expect([
      size(sprites.starLayers.far),
      size(sprites.starLayers.near),
    ]).toEqual([
      [320, 480],
      [320, 480],
    ]);
  });
});
