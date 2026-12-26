import type {SoundEffect} from '../../app/src/sound/sound-effects.ts';
import {bounce} from './effects/bounce.ts';
import {explosion} from './effects/explosion.ts';
import {fireball} from './effects/fireball.ts';
import {glassBreak} from './effects/glass-break.ts';
import {goo} from './effects/goo.ts';
import {heart} from './effects/heart.ts';
import {iceScrape} from './effects/ice-scrape.ts';
import {lifeLost} from './effects/life-lost.ts';
import {spikesBack} from './effects/spikes-back.ts';
import {whoosh} from './effects/whoosh.ts';
import {wormhole} from './effects/wormhole.ts';
import type {SoundGenerator} from './sound-generator.ts';

const SOUNDS_FOLDER = 'app/resources/sounds';

export const SFX_GENERATORS: Readonly<Record<SoundEffect, SoundGenerator>> = {
  bounce,
  'life-lost': lifeLost,
  heart,
  'glass-break': glassBreak,
  goo,
  'ice-scrape': iceScrape,
  fireball,
  explosion,
  wormhole,
  'spikes-back': spikesBack,
  whoosh,
};

export function soundFile(effect: SoundEffect): string {
  return `${SOUNDS_FOLDER}/${effect}.wav`;
}
