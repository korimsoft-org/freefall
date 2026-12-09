import type {SoundEffect} from '../app/src/sound/sound-effects.ts';
import {bounce} from './bounce.ts';
import {explosion} from './explosion.ts';
import {fireball} from './fireball.ts';
import {glassBreak} from './glass-break.ts';
import {goo} from './goo.ts';
import {heart} from './heart.ts';
import {lifeLost} from './life-lost.ts';
import type {SoundGenerator} from './sound-generator.ts';

export const SOUNDS_FOLDER = 'app/resources/sounds';

export const SOUND_GENERATORS: Readonly<Record<SoundEffect, SoundGenerator>> = {
  bounce,
  'life-lost': lifeLost,
  heart,
  'glass-break': glassBreak,
  goo,
  fireball,
  explosion,
};

export function soundFile(effect: SoundEffect): string {
  return `${SOUNDS_FOLDER}/${effect}.wav`;
}
