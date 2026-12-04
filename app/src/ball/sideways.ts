export type SidewaysMotion = {
    topSpeed: number,
    acceleration: number,
    airFriction: number,
};

export const Steering = {
    Left: -1,
    None: 0,
    Right: 1,
} as const;

export type Steering = typeof Steering[keyof typeof Steering];

// So that no platform, however slippery or sticky, stops the ball from stopping or from moving.
const LEAST_SHARE = .15;

export function nextSidewaysSpeed(speed: number, steering: Steering, platformFriction: number, motion: SidewaysMotion): number {
    const brake: number = Math.max(motion.airFriction + platformFriction, LEAST_SHARE * motion.airFriction);
    if (steering === Steering.None) {
        return Math.sign(speed) * Math.max(Math.abs(speed) - brake, 0);
    }
    if (speed * steering < 0) {
        return capped(speed + steering * (motion.acceleration + brake), motion.topSpeed);
    }
    const gain: number = Math.max(motion.acceleration - platformFriction, LEAST_SHARE * motion.acceleration);
    return steering * Math.min(Math.abs(speed) + gain, motion.topSpeed);
}

function capped(speed: number, topSpeed: number): number {
    return Math.max(-topSpeed, Math.min(speed, topSpeed));
}
