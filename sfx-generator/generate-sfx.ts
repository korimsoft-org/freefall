import {writeFileSync} from 'node:fs';
import {SOUND_GENERATORS, soundFile} from './sound-generators.ts';
import {type SoundSelection, selectSounds} from './sound-selection.ts';

const selection: SoundSelection = selectSounds(process.argv.slice(2));
if (selection.unknown.length > 0) {
  console.error(
    `Unknown sound: ${selection.unknown.join(', ')}. ` +
      `Known: ${Object.keys(SOUND_GENERATORS).join(', ')}.`,
  );
  process.exit(1);
}
for (const effect of selection.effects) {
  writeFileSync(soundFile(effect), SOUND_GENERATORS[effect]());
  console.log(`Wrote ${soundFile(effect)}`);
}
