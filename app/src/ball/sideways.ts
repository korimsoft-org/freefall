import { clamp } from '../math/clamp';

export type SidewaysMotion = {
    topSpeed: number,
    acceleration: number,
    airFriction: number,
    minimalUserControlShare: number,
};

export const Steering = {
    Left: -1,
    None: 0,
    Right: 1,
} as const;

export type Steering = typeof Steering[keyof typeof Steering];

export function nextSidewaysSpeed(speed: number, steering: Steering, platformFriction: number, motion: SidewaysMotion): number {
    const brake: number = Math.max(motion.airFriction + platformFriction, motion.minimalUserControlShare * motion.airFriction);
    if (steering === Steering.None) {
        return Math.sign(speed) * Math.max(Math.abs(speed) - brake, 0);
    }
    if (speed * steering < 0) {
        return clamp(speed + steering * (motion.acceleration + brake), -motion.topSpeed, motion.topSpeed);
    }
    const gain: number = Math.max(motion.acceleration - platformFriction, motion.minimalUserControlShare * motion.acceleration);
    return steering * Math.min(Math.abs(speed) + gain, motion.topSpeed);
}
