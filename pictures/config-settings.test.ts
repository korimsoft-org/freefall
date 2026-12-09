import type {GameConfigJson} from '../browser-game/game-config-plugin.ts';
import {
  aConfigSetting,
  checkedValue,
  parseConfigSetting,
  withConfigSettings,
  type ConfigSetting,
} from './config-settings.ts';

const config: GameConfigJson = {
  lives: {start: 3, max: 5},
  highScores: [{name: 'NOVA', score: 5000}],
  spawning: {basic: {chance: 0.4, items: {fireball: 0.02}}},
  respawn: {passThroughMs: 500},
};

describe('parseConfigSetting', () => {
  it('splits a setting into its path and its value', () => {
    expect(parseConfigSetting('spawning.basic.items.fireball=0.4')).toEqual(
      aConfigSetting('spawning.basic.items.fireball', '0.4'),
    );
  });

  it('splits at the first =, so a string value may hold one', () => {
    expect(parseConfigSetting('name="a=b"')).toEqual(
      aConfigSetting('name', '"a=b"'),
    );
  });

  it('refuses a setting without a path', () => {
    expect(() => parseConfigSetting('=4')).toThrow('<path>=<value>');
  });

  it('refuses a setting without =', () => {
    expect(() => parseConfigSetting('lives.start')).toThrow('<path>=<value>');
  });
});

describe('checkedValue', () => {
  it.each([
    ['spawning.basic.items.fireball', '0.4', 0.4],
    ['highScores.0.name', '"ZAP"', 'ZAP'],
    ['respawn', '{"passThroughMs":100}', {passThroughMs: 100}],
  ])('reads the value of %s as JSON: %s', (path, text, value) => {
    expect(checkedValue(config, aConfigSetting(path, text))).toEqual(value);
  });

  it('names an unknown path', () => {
    expect(() =>
      checkedValue(
        config,
        aConfigSetting('spawning.basic.items.firebal', '0.4'),
      ),
    ).toThrow('unknown config path spawning.basic.items.firebal');
  });

  it('names a path that goes on past a number', () => {
    expect(() =>
      checkedValue(config, aConfigSetting('lives.start.x', '1')),
    ).toThrow('unknown config path lives.start.x');
  });

  it('says which type a path takes when the value has another', () => {
    expect(() =>
      checkedValue(config, aConfigSetting('lives.start', '"3"')),
    ).toThrow('lives.start takes a number, not "3"');
  });

  it('says which type a path takes when the value is no JSON', () => {
    expect(() =>
      checkedValue(config, aConfigSetting('lives.start', 'many')),
    ).toThrow('lives.start takes a number, not many');
  });

  it('tells an array from an object', () => {
    expect(() =>
      checkedValue(config, aConfigSetting('highScores', '{}')),
    ).toThrow('highScores takes an array');
  });
});

describe('withConfigSettings', () => {
  it('changes only the values at the paths', () => {
    const settings: ConfigSetting[] = [
      aConfigSetting('spawning.basic.items.fireball', '0.4'),
      aConfigSetting('lives.start', '1'),
    ];
    expect(withConfigSettings(config, settings)).toEqual({
      lives: {start: 1, max: 5},
      highScores: [{name: 'NOVA', score: 5000}],
      spawning: {basic: {chance: 0.4, items: {fireball: 0.4}}},
      respawn: {passThroughMs: 500},
    });
  });

  it('changes a value inside an array and keeps it an array', () => {
    const changed: GameConfigJson = withConfigSettings(config, [
      aConfigSetting('highScores.0.name', '"ZAP"'),
    ]);
    expect(changed.highScores).toEqual([{name: 'ZAP', score: 5000}]);
  });

  it('leaves the config it is given as it was', () => {
    const copy: GameConfigJson = structuredClone(config);
    withConfigSettings(config, [aConfigSetting('lives.start', '1')]);
    expect(config).toEqual(copy);
  });

  it('refuses a setting with an unknown path', () => {
    expect(() =>
      withConfigSettings(config, [aConfigSetting('lives.begin', '1')]),
    ).toThrow('unknown config path lives.begin');
  });
});
