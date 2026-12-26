import {rollFrameAt} from './roll';

describe('rollFrameAt', () => {
  const RADIUS = 10;
  const FRAMES = 4;
  const QUARTER_TURN: number = (RADIUS * Math.PI) / 2;

  it.each([
    ['the first frame at x 0', 0, 0],
    ['two frames on after a quarter turn to the right', QUARTER_TURN, 2],
    ['a frame on after an eighth of a turn', QUARTER_TURN / 2, 1],
    ['a frame back, the last one, to the left', -QUARTER_TURN / 2, 3],
    ['the first frame again after half a turn', 2 * QUARTER_TURN, 0],
    ['the nearest frame in between', QUARTER_TURN * 0.8, 2],
  ])(
    'shows a ball of radius 10 with 4 frames per half turn at %s (x %d → frame %d)',
    (_case, x, frame) => {
      expect(rollFrameAt(x, RADIUS, FRAMES)).toBe(frame);
    },
  );
});
