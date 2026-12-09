import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {SOUND_GENERATORS} from './sound-generators.ts';
import {type SoundSelection, selectSounds} from './sound-selection.ts';

describe('selectSounds', () => {
  it('selects every sound when no name is given', () => {
    const selection: SoundSelection = selectSounds([]);
    assert.deepEqual(selection, {
      effects: Object.keys(SOUND_GENERATORS),
      unknown: [],
    });
  });

  it('selects only the named sounds', () => {
    const selection: SoundSelection = selectSounds(['goo', 'bounce']);
    assert.deepEqual(selection, {effects: ['bounce', 'goo'], unknown: []});
  });

  it('reports the names that are not sounds', () => {
    const selection: SoundSelection = selectSounds(['bounce', 'boing']);
    assert.deepEqual(selection.unknown, ['boing']);
  });
});
