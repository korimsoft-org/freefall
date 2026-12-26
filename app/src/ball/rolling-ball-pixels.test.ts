import {
  bandColors,
  ROLL_FRAMES,
  rollingBallFrames,
  type BandedBallColors,
} from './rolling-ball-pixels';
import {ballPixels} from './ball-pixels';
import type {BallColors} from '../theme/theme';
import type {PixelGrid} from '../pixel-art/pixel-art';

const BALL: BallColors = {
  highlight: 'highlight',
  light: 'light',
  mid: 'mid',
  shadow: 'shadow',
  rimLit: 'rimLit',
  rimDark: 'rimDark',
};
const BAND: BallColors = {
  highlight: 'band',
  light: 'band',
  mid: 'band',
  shadow: 'band',
  rimLit: 'rimLit',
  rimDark: 'rimDark',
};
const COLORS: BandedBallColors = {ball: BALL, band: BAND};
const DIAMETER = 20;
const TOP = [10, 3];
const RIGHT = [16, 10];
const BOTTOM_RIGHT = [14, 14];
const TOP_RIGHT = [14, 5];

describe('bandColors', () => {
  it("is two shades darker than the ball, down to the rim's dark colour, and leaves the rim as it is", () => {
    expect(bandColors(BALL)).toEqual({
      highlight: 'mid',
      light: 'shadow',
      mid: 'rimDark',
      shadow: 'rimDark',
      rimLit: 'rimLit',
      rimDark: 'rimDark',
    });
  });
});

describe('rollingBallFrames', () => {
  it.each([
    ['level', 0, RIGHT, TOP],
    ['falling to the right', ROLL_FRAMES / 4, BOTTOM_RIGHT, TOP_RIGHT],
    ['upright', ROLL_FRAMES / 2, TOP, RIGHT],
    ['rising to the right', (ROLL_FRAMES * 3) / 4, TOP_RIGHT, BOTTOM_RIGHT],
  ])(
    'turns the band clockwise: %s in frame %d, over (%s) and not over (%s)',
    (_case, frame, [bandX, bandY], [plainX, plainY]) => {
      const pixels: PixelGrid = rollingBallFrames(DIAMETER, COLORS)[frame];

      expect(pixels[bandY][bandX]).toBe('band');
      expect(pixels[plainY][plainX]).not.toBe('band');
    },
  );

  it('keeps the light, the rim and the round shape of the ball in place in every frame: outside the band each pixel is that of the ball that does not roll', () => {
    const plain: PixelGrid = ballPixels(DIAMETER, BALL);

    rollingBallFrames(DIAMETER, COLORS).forEach(frame =>
      expect(
        frame.map((row, y) =>
          row.map((color, x) => (color === 'band' ? plain[y][x] : color)),
        ),
      ).toEqual(plain),
    );
  });
});
