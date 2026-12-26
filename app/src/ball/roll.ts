// The ball's marking looks the same again after half a turn.
export const ROLL_PERIOD = Math.PI;

// A ball that rolls without slipping turns by the distance it goes over its radius, so its x alone gives the frame.
export function rollFrameAt(
  x: number,
  radius: number,
  frameCount: number,
): number {
  const framesTurned: number = Math.round(
    (x / radius / ROLL_PERIOD) * frameCount,
  );
  return ((framesTurned % frameCount) + frameCount) % frameCount;
}
