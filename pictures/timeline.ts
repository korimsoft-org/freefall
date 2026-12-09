import {STEER_KEYS, STEER_MS} from '../browser-game/steering.ts';

export const Steering = {
  None: 'none',
  Pattern: 'pattern',
} as const;

export type Steering = (typeof Steering)[keyof typeof Steering];

export type TimelineSettings = {
  frames: number;
  everyMs: number;
  steering: Steering;
};

export const MomentKind = {
  Picture: 'picture',
  Steer: 'steer',
} as const;

export type Moment =
  | {kind: typeof MomentKind.Picture; atMs: number; frame: number}
  | {kind: typeof MomentKind.Steer; atMs: number; key: string | null};

function pictures({frames, everyMs}: TimelineSettings): Moment[] {
  return Array.from({length: frames}, (_, index) => ({
    kind: MomentKind.Picture,
    atMs: (index + 1) * everyMs,
    frame: index + 1,
  }));
}

// A key held when a picture is taken stays held, so the steering goes on as it would without the picture.
function steers(lastPictureMs: number): Moment[] {
  return Array.from(
    {length: Math.ceil(lastPictureMs / STEER_MS)},
    (_, step) => ({
      kind: MomentKind.Steer,
      atMs: step * STEER_MS,
      key: STEER_KEYS[step % STEER_KEYS.length],
    }),
  );
}

// Times are of game time after Start; at the same time a steer comes before a picture.
export function shotTimeline(settings: TimelineSettings): Moment[] {
  const pictureMoments: Moment[] = pictures(settings);
  const lastPictureMs: number = settings.frames * settings.everyMs;
  const steerMoments: Moment[] =
    settings.steering === Steering.Pattern ? steers(lastPictureMs) : [];
  return [...steerMoments, ...pictureMoments].sort(
    (one, other) => one.atMs - other.atMs,
  );
}
