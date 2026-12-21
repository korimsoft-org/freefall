import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {describe, it} from 'node:test';
import type {SoundEffect} from '../../app/src/sound/sound-effects.ts';
import {SFX_GENERATORS, soundFile} from './sfx-generators.ts';

const EFFECTS: SoundEffect[] = Object.keys(SFX_GENERATORS) as SoundEffect[];

describe('sound generators', () => {
  for (const effect of EFFECTS) {
    it(`make ${effect}.wav as it is committed (run pnpm generate-sfx after changing its generator)`, () => {
      const committed: Buffer = readFileSync(soundFile(effect));
      const generated: Buffer = SFX_GENERATORS[effect]();
      assert.ok(generated.equals(committed));
    });

    it(`make ${effect} the same every time`, () => {
      const first: Buffer = SFX_GENERATORS[effect]();
      const second: Buffer = SFX_GENERATORS[effect]();
      assert.ok(first.equals(second));
    });
  }
});
