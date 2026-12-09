import {parseArgs} from 'node:util';

export type SpriteOptions = {
  name: string | undefined;
  // Checked after the name, so a wrong name is answered with the list of names first.
  topic: string | undefined;
  scale: number | undefined;
  text: string;
};

export const DEFAULT_TEXT = '+500';

function scaleOf(text: string | undefined): number | undefined {
  if (text === undefined) {
    return undefined;
  }
  const scale: number = Number(text);
  if (!Number.isInteger(scale) || scale < 1) {
    throw new Error(`--scale takes a whole number from 1, not "${text}"`);
  }
  return scale;
}

export function parseSpriteOptions(args: string[]): SpriteOptions {
  const {values, positionals} = parseArgs({
    args,
    allowPositionals: true,
    options: {
      topic: {type: 'string'},
      scale: {type: 'string'},
      text: {type: 'string', default: DEFAULT_TEXT},
    },
  });
  if (positionals.length > 1) {
    throw new Error(
      `pnpm sprite takes one sprite name, not ${positionals.join(' ')}`,
    );
  }
  return {
    name: positionals[0],
    topic: values.topic,
    scale: scaleOf(values.scale),
    text: values.text,
  };
}
