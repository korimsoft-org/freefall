import type {GameConfig} from '../../game/game-config';
import {aHighScore} from '../../high-scores/high-score';

export const TEST_CONFIG: GameConfig = {
  lives: {start: 3, max: 5},
  highScores: [
    aHighScore('NOVA', 5000),
    aHighScore('PIXEL', 4500),
    aHighScore('COMET', 4000),
    aHighScore('ORBIT', 3500),
    aHighScore('ZAP', 3000),
    aHighScore('BLIP', 2500),
    aHighScore('DROP', 2000),
    aHighScore('FLOAT', 1500),
    aHighScore('SKY', 1000),
    aHighScore('BIT', 500),
  ],
  items: {
    life: {score: 500},
    fireball: {
      score: 100,
      durationMs: 2000,
      explodeSlowdown: 0.3,
    },
    wormhole: {score: 100, durationMs: 10000, topBounce: 0.5},
  },
  platformBreakScore: 200,
  crackedBreakScore: 50,
  respawn: {passThroughMs: 500},
  motion: {
    platformRiseSpeed: 150,
    gravity: 250,
    sidewaysTopSpeed: 325,
    sidewaysAcceleration: 3250,
    airFriction: 3250,
    minimalUserControlShare: 0.15,
  },
  spawning: {
    basic: {
      chance: 0.4,
      friction: 0,
      bounce: 0.25,
      topSpeedShare: 1,
      cornerKick: 25,
      items: {life: 0.01},
    },
    glass: {
      chance: 0.05,
      friction: 0,
      bounce: 0.25,
      topSpeedShare: 1,
      cornerKick: 25,
      breakSpeed: 300,
      breakSlowdown: 0.3,
      crackMs: 500,
      items: {life: 0.02},
    },
    sticky: {
      chance: 0.05,
      friction: 1500,
      bounce: 0,
      topSpeedShare: 0.4,
      cornerKick: 5,
      items: {life: 0.02},
    },
  },
};
