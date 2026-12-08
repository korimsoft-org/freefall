import type { GameConfig } from '../../game/game-config';

export const TEST_CONFIG: GameConfig = {
    lives: { start: 3, max: 5 },
    highScores: [
        { name: 'NOVA', score: 5000 },
        { name: 'PIXEL', score: 4500 },
        { name: 'COMET', score: 4000 },
        { name: 'ORBIT', score: 3500 },
        { name: 'ZAP', score: 3000 },
        { name: 'BLIP', score: 2500 },
        { name: 'DROP', score: 2000 },
        { name: 'FLOAT', score: 1500 },
        { name: 'SKY', score: 1000 },
        { name: 'BIT', score: 500 },
    ],
    items: { life: { score: 500 }, fireball: { score: 100, durationMs: 2000, explodeSlowdown: 0.3, explosionScore: 50 } },
    respawn: { passThroughMs: 500 },
    motion: { platformRiseSpeed: 150, gravity: 250, sidewaysTopSpeed: 325, sidewaysAcceleration: 3250, airFriction: 3250, minimalUserControlShare: 0.15 },
    spawning: {
        basic: { chance: 0.4, friction: 0, bounce: 0.25, topSpeedShare: 1, cornerKick: 25, items: { life: 0.01 } },
        glass: { chance: 0.05, friction: 0, bounce: 0.25, topSpeedShare: 1, cornerKick: 25, breakSpeed: 300, breakSlowdown: 0.3, crackMs: 500, items: { life: 0.02 } },
        sticky: { chance: 0.05, friction: 1500, bounce: 0, topSpeedShare: 0.4, cornerKick: 5, items: { life: 0.02 } },
    },
};
