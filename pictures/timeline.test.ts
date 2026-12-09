import {STEER_KEYS, STEER_MS} from '../browser-game/steering.ts';
import {MomentKind, shotTimeline, Steering, type Moment} from './timeline.ts';

describe('shotTimeline', () => {
  it('takes the pictures every so long, the first that long after Start', () => {
    expect(
      shotTimeline({frames: 2, everyMs: 3000, steering: Steering.None}),
    ).toEqual([
      {kind: MomentKind.Picture, atMs: 3000, frame: 1},
      {kind: MomentKind.Picture, atMs: 6000, frame: 2},
    ]);
  });

  it('steers by the pattern, a key per STEER_MS from Start, until the last picture', () => {
    const lastPictureMs: number = 4 * STEER_MS;
    const steers: Moment[] = shotTimeline({
      frames: 1,
      everyMs: lastPictureMs,
      steering: Steering.Pattern,
    }).filter(moment => moment.kind === MomentKind.Steer);
    expect(steers).toEqual(
      [0, 1, 2, 3].map(step => ({
        kind: MomentKind.Steer,
        atMs: step * STEER_MS,
        key: STEER_KEYS[step % STEER_KEYS.length],
      })),
    );
  });

  it('puts the moments in the order of their times', () => {
    const times: number[] = shotTimeline({
      frames: 3,
      everyMs: 1500,
      steering: Steering.Pattern,
    }).map(moment => moment.atMs);
    expect(times).toEqual([...times].sort((one, other) => one - other));
  });

  it('steers before taking a picture at the same time', () => {
    const moments: Moment[] = shotTimeline({
      frames: 1,
      everyMs: STEER_MS,
      steering: Steering.Pattern,
    });
    expect(moments.map(moment => moment.kind)).toEqual([
      MomentKind.Steer,
      MomentKind.Picture,
    ]);
  });
});
