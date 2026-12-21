import type {SoundEffect} from '../../app/src/sound/sound-effects.ts';
import {SFX_GENERATORS} from './sfx-generators.ts';

export type SoundSelection = {
  effects: SoundEffect[];
  unknown: string[];
};

export function selectSounds(names: readonly string[]): SoundSelection {
  const known: SoundEffect[] = Object.keys(SFX_GENERATORS) as SoundEffect[];
  if (names.length === 0) {
    return {effects: known, unknown: []};
  }
  return {
    effects: known.filter(effect => names.includes(effect)),
    unknown: names.filter(name => !(known as string[]).includes(name)),
  };
}
