import {
  themeFrom,
  type ColorLookup,
  type Theme,
} from '../../app/src/theme/theme.ts';

export const LETTER_BAND_COUNT = 6;

export type IconColors = {
  theme: Theme;
  outline: string;
  // The ghost copies of the falling ball, the one farther back first.
  ghosts: string[];
  letter: {
    // From the top of the letter to its bottom.
    bands: string[];
    outline: string;
    shadow: string;
  };
};

export function iconColors(color: ColorLookup): IconColors {
  return {
    theme: themeFrom(color),
    outline: color('app-icon-outline'),
    ghosts: [color('app-icon-ghost-far'), color('app-icon-ghost-near')],
    letter: {
      bands: Array.from({length: LETTER_BAND_COUNT}, (_, i) =>
        color(`app-icon-letter-band-${i}`),
      ),
      outline: color('app-icon-letter-outline'),
      shadow: color('app-icon-letter-shadow'),
    },
  };
}
