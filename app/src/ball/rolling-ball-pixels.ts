import type {BallColors} from '../theme/theme';
import type {PixelGrid} from '../pixel-art/pixel-art';
import {pixelCentre} from '../pixel-art/pixel-centre';
import {aVector} from 'korimsoft-korimath';
import type {Vector} from 'korimsoft-korimath';
import {ballPixels} from './ball-pixels';
import {ROLL_PERIOD} from './roll';

export type BandedBallColors = {ball: BallColors; band: BallColors};

export const ROLL_FRAMES = 16;

const BAND_HALF_WIDTH_SHARE = 0.26;

// Two shades darker than the ball, so the light stays at the upper left on the band too. The rim has no band.
export function bandColors(ball: BallColors): BallColors {
  return {
    ...ball,
    highlight: ball.mid,
    light: ball.shadow,
    mid: ball.rimDark,
    shadow: ball.rimDark,
  };
}

// Only the band turns, clockwise from level; the light does not turn with the ball.
function rollingBallPixels(
  diameter: number,
  colors: BandedBallColors,
  angle: number,
): PixelGrid {
  const radius: number = diameter / 2;
  const acrossBand: Vector = aVector(-Math.sin(angle), Math.cos(angle));
  const bandPixels: PixelGrid = ballPixels(diameter, colors.band);
  return ballPixels(diameter, colors.ball).map((row, y) =>
    row.map((color, x) => {
      const fromCentre: Vector = aVector(
        pixelCentre(x, y).x - radius,
        pixelCentre(x, y).y - radius,
      );
      const distanceFromBandMiddle: number = Math.abs(
        fromCentre.x * acrossBand.x + fromCentre.y * acrossBand.y,
      );
      return distanceFromBandMiddle < radius * BAND_HALF_WIDTH_SHARE
        ? bandPixels[y][x]
        : color;
    }),
  );
}

export function rollingBallFrames(
  diameter: number,
  colors: BandedBallColors,
): PixelGrid[] {
  return Array.from({length: ROLL_FRAMES}, (_, frame) =>
    rollingBallPixels(diameter, colors, (frame / ROLL_FRAMES) * ROLL_PERIOD),
  );
}
