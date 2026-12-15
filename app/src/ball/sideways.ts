import {clamp} from 'korimsoft-korimath';

export type SidewaysMotion = {
  topSpeed: number;
  acceleration: number;
  airFriction: number;
  minimalUserControlShare: number;
};

export type Grip = {
  friction: number;
  topSpeedShare: number;
};

export const AIR_GRIP: Grip = {friction: 0, topSpeedShare: 1};

export const Steering = {
  Left: -1,
  None: 0,
  Right: 1,
} as const;

export type Steering = (typeof Steering)[keyof typeof Steering];

export function nextSidewaysSpeed(
  speed: number,
  steering: Steering,
  grip: Grip,
  motion: SidewaysMotion,
): number {
  const brake: number = Math.max(
    motion.airFriction + grip.friction,
    motion.minimalUserControlShare * motion.airFriction,
  );
  const topSpeed: number = motion.topSpeed * grip.topSpeedShare;
  if (steering === Steering.None) {
    return Math.sign(speed) * Math.max(Math.abs(speed) - brake, 0);
  }
  if (speed * steering < 0) {
    return clamp(
      speed + steering * (motion.acceleration + brake),
      -topSpeed,
      topSpeed,
    );
  }
  if (Math.abs(speed) > topSpeed) {
    return steering * Math.max(Math.abs(speed) - brake, topSpeed);
  }
  const gain: number = Math.max(
    motion.acceleration - grip.friction,
    motion.minimalUserControlShare * motion.acceleration,
  );
  return steering * Math.min(Math.abs(speed) + gain, topSpeed);
}
