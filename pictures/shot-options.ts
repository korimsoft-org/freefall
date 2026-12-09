import {parseArgs} from 'node:util';
import {SEED} from '../browser-game/seeded-random.ts';
import {parseConfigSetting, type ConfigSetting} from './config-settings.ts';
import {DEFAULT_PICTURE_NAME} from './picture-files.ts';
import {Steering} from './timeline.ts';
import {kebabCaseOption} from './topic.ts';

export type ShotOptions = {
  topic: string;
  name: string;
  frames: number;
  everyMs: number;
  beforeStart: boolean;
  settings: ConfigSetting[];
  seed: number;
  steering: Steering;
  preview: string | undefined;
};

const DEFAULT_FRAMES = 4;
const DEFAULT_EVERY_SECONDS = 1.5;

function positiveNumber(
  option: string,
  text: string | undefined,
  fallback: number,
): number {
  if (text === undefined) {
    return fallback;
  }
  const value: number = Number(text);
  if (!(value > 0)) {
    throw new Error(`--${option} takes a number above 0, not "${text}"`);
  }
  return value;
}

function wholeNumber(
  option: string,
  text: string | undefined,
  fallback: number,
): number {
  const value: number = positiveNumber(option, text, fallback);
  if (!Number.isInteger(value)) {
    throw new Error(`--${option} takes a whole number, not "${text}"`);
  }
  return value;
}

export function parseShotOptions(args: string[]): ShotOptions {
  const {values} = parseArgs({
    args,
    options: {
      topic: {type: 'string'},
      name: {type: 'string'},
      frames: {type: 'string'},
      every: {type: 'string'},
      'before-start': {type: 'boolean', default: false},
      set: {type: 'string', multiple: true, default: []},
      seed: {type: 'string'},
      steer: {type: 'boolean', default: false},
      preview: {type: 'string'},
    },
  });
  return {
    topic: kebabCaseOption('topic', values.topic),
    name: kebabCaseOption('name', values.name ?? DEFAULT_PICTURE_NAME),
    frames: wholeNumber('frames', values.frames, DEFAULT_FRAMES),
    everyMs:
      positiveNumber('every', values.every, DEFAULT_EVERY_SECONDS) * 1000,
    beforeStart: values['before-start'],
    settings: values.set.map(parseConfigSetting),
    seed: wholeNumber('seed', values.seed, SEED),
    steering: values.steer ? Steering.Pattern : Steering.None,
    preview:
      values.preview === undefined
        ? undefined
        : kebabCaseOption('preview', values.preview),
  };
}
