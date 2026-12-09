import {DEFAULT_TEXT, parseSpriteOptions} from './sprite-options.ts';

describe('parseSpriteOptions', () => {
  it('reads the sprite name and every option', () => {
    expect(
      parseSpriteOptions([
        'floatingText',
        '--topic',
        'glass',
        '--scale',
        '4',
        '--text',
        '+200',
      ]),
    ).toEqual({name: 'floatingText', topic: 'glass', scale: 4, text: '+200'});
  });

  it('leaves the scale to the sprite and shows +500 by default', () => {
    expect(parseSpriteOptions(['ball'])).toEqual({
      name: 'ball',
      topic: undefined,
      scale: undefined,
      text: DEFAULT_TEXT,
    });
  });

  it('gives no name when none is given', () => {
    expect(parseSpriteOptions([]).name).toBeUndefined();
  });

  it.each(['0', '1.5', 'big'])('refuses the scale %s', scale => {
    expect(() => parseSpriteOptions(['ball', '--scale', scale])).toThrow(
      '--scale takes a whole number from 1',
    );
  });

  it('refuses a second sprite name', () => {
    expect(() => parseSpriteOptions(['ball', 'life'])).toThrow(
      'pnpm sprite takes one sprite name',
    );
  });
});
