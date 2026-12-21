import type {PixelGrid} from '../../app/src/pixel-art/pixel-art.ts';
import {iconColors, type IconColors} from './icon-colors.ts';
import {faviconPixels} from './favicon.ts';
import {iconSvg} from './icon-svg.ts';
import {launcherIconPixels} from './launcher-icon.ts';
import {themeCssColors} from './theme-css.ts';

// Vite copies its public folder into dist/ as it is, so the manifest can name the icons.
// Both paths are relative to the repository, where the pnpm scripts run.
export const ICON_FOLDER = 'app/public';
export const THEME_CSS = 'app/resources/styles/theme.css';

const APPLE_TOUCH_ICON_SIZE = 180;
const MANIFEST_ICON_SIZES = [192, 512];

export type TextFile = {
  name: string;
  text: string;
};

// A PNG file of the pixel art, scaled to the size; png.ts encodes it.
export type PngFile = {
  name: string;
  pixels: PixelGrid;
  size: number;
};

export type IconFiles = {
  texts: TextFile[];
  pngs: PngFile[];
};

function launcherIconName(size: number): string {
  return `icon-${size}.png`;
}

function manifest(colors: IconColors): string {
  const [bottomBand] = colors.theme.backgroundBands;
  const icons = MANIFEST_ICON_SIZES.flatMap(size =>
    ['any', 'maskable'].map(purpose => ({
      src: launcherIconName(size),
      sizes: `${size}x${size}`,
      type: 'image/png',
      purpose,
    })),
  );
  return `${JSON.stringify(
    {
      name: 'Freefall',
      short_name: 'Freefall',
      start_url: './',
      scope: './',
      display: 'fullscreen',
      orientation: 'portrait',
      background_color: bottomBand,
      theme_color: bottomBand,
      icons,
    },
    null,
    2,
  )}\n`;
}

// Every file of the favicon and the launcher icons, drawn in the colours of theme.css.
export function iconFiles(themeCss: string): IconFiles {
  const colors: IconColors = iconColors(themeCssColors(themeCss));
  const launcher: PixelGrid = launcherIconPixels(colors);
  return {
    texts: [
      {name: 'favicon.svg', text: iconSvg(faviconPixels(colors))},
      {name: 'manifest.webmanifest', text: manifest(colors)},
    ],
    pngs: [
      {
        name: 'apple-touch-icon.png',
        pixels: launcher,
        size: APPLE_TOUCH_ICON_SIZE,
      },
      ...MANIFEST_ICON_SIZES.map(size => ({
        name: launcherIconName(size),
        pixels: launcher,
        size,
      })),
    ],
  };
}
