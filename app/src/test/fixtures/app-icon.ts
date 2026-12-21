import type {AppIconColors} from '../../app-icon/app-icon-colors';
import {givenTheme} from './fixtures';

export function givenAppIconColors(
  colors: Partial<AppIconColors> = {},
): AppIconColors {
  return {
    theme: givenTheme(),
    outline: '#a1c001',
    ghosts: ['#a1c002', '#a1c003'],
    letter: {
      bands: ['#a1c004', '#a1c005'],
      outline: '#a1c006',
      shadow: '#a1c007',
    },
    ...colors,
  };
}
