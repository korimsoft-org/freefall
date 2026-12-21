import {themeFrom} from '../../app/src/theme/theme.ts';
import type {IconColors} from './icon-colors.ts';

// Colours easy to tell apart: each game colour is its own name, e.g. 'theme:ball-highlight'.
export function givenIconColors(colors: Partial<IconColors> = {}): IconColors {
  return {
    theme: themeFrom(name => `theme:${name}`),
    outline: 'outline',
    ghosts: ['ghost-far', 'ghost-near'],
    letter: {
      bands: ['letter-top', 'letter-bottom'],
      outline: 'letter-outline',
      shadow: 'letter-shadow',
    },
    ...colors,
  };
}
