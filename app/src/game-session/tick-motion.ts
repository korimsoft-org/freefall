import type { MotionConfig } from '../game-config/game-config';

const MS_PER_SECOND = 1000;

export type TickMotion = {
    platformSpeed: number,
    gravity: number,
    sidewaysSpeed: number,
};

export function toTickMotion(motion: MotionConfig, tickMs: number): TickMotion {
    const tickSeconds: number = tickMs / MS_PER_SECOND;
    return {
        platformSpeed: -motion.platformRiseSpeed * tickSeconds,
        gravity: motion.gravity * tickSeconds * tickSeconds,
        sidewaysSpeed: motion.sidewaysSpeed * tickSeconds,
    };
}
