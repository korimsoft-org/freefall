import {SEED} from '../browser-game/seeded-random.ts';
import {aConfigSetting} from './config-settings.ts';
import {parseShotOptions, type ShotOptions} from './shot-options.ts';
import {Steering} from './timeline.ts';

describe('parseShotOptions', () => {
  it('takes 4 pictures 1.5 s apart, unsteered, with the benchmark seed, by default', () => {
    expect(parseShotOptions(['--topic', 'glass'])).toEqual({
      topic: 'glass',
      name: 'game',
      frames: 4,
      everyMs: 1500,
      beforeStart: false,
      settings: [],
      seed: SEED,
      steering: Steering.None,
      preview: undefined,
    });
  });

  it('reads every option', () => {
    const options: ShotOptions = parseShotOptions([
      '--topic=glass',
      '--name=busy',
      '--frames=2',
      '--every=3',
      '--before-start',
      '--set=spawning.glass.chance=0.5',
      '--set=lives.start=1',
      '--seed=7',
      '--steer',
      '--preview=glass-busy',
    ]);
    expect(options).toEqual({
      topic: 'glass',
      name: 'busy',
      frames: 2,
      everyMs: 3000,
      beforeStart: true,
      settings: [
        aConfigSetting('spawning.glass.chance', '0.5'),
        aConfigSetting('lives.start', '1'),
      ],
      seed: 7,
      steering: Steering.Pattern,
      preview: 'glass-busy',
    });
  });

  it('says --topic is needed when it is missing', () => {
    expect(() => parseShotOptions([])).toThrow('--topic is needed');
  });

  it('refuses a topic that is not kebab-case', () => {
    expect(() => parseShotOptions(['--topic', '../x'])).toThrow(
      '--topic must be a kebab-case name',
    );
  });

  it('refuses a number of pictures that is not whole', () => {
    expect(() => parseShotOptions(['--topic=a', '--frames=1.5'])).toThrow(
      '--frames takes a whole number',
    );
  });

  it('refuses a time apart that is not above 0', () => {
    expect(() => parseShotOptions(['--topic=a', '--every=0'])).toThrow(
      '--every takes a number above 0',
    );
  });

  it('refuses an option it does not know', () => {
    expect(() => parseShotOptions(['--topic=a', '--fames=2'])).toThrow(
      "Unknown option '--fames'",
    );
  });
});
