import type {PixelGrid} from '../pixel-art/pixel-art';
import {appIconColors, type AppIconColors} from './app-icon-colors';
import {faviconPixels} from './favicon';
import {iconSvg} from './icon-svg';
import {launcherIconPixels} from './launcher-icon';
import {themeCssColors} from './theme-css';

// Vite copies its public folder into dist/ as it is, so the manifest can name the icons.
export const APP_ICON_FOLDER = 'app/public';
export const THEME_CSS = 'app/resources/styles/theme.css';

const APPLE_TOUCH_ICON_SIZE = 180;
const MANIFEST_ICON_SIZES = [192, 512];

export type TextFile = {
  name: string;
  text: string;
};

// A PNG file of the pixel art, scaled to the size; encoding it is left to the generator, which runs in Node.
export type PngFile = {
  name: string;
  pixels: PixelGrid;
  size: number;
};

export type AppIconFiles = {
  texts: TextFile[];
  pngs: PngFile[];
};

function launcherIconName(size: number): string {
  return `icon-${size}.png`;
}

function manifest(colors: AppIconColors): string {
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
export function appIconFiles(themeCss: string): AppIconFiles {
  const colors: AppIconColors = appIconColors(themeCssColors(themeCss));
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
