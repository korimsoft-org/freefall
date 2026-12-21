import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {iconColors} from './icon-colors.ts';
import type * as IconFilesModule from './icon-files.ts';
import type {IconFiles} from './icon-files.ts';
import type * as FaviconModule from './favicon.ts';
import type * as LauncherIconModule from './launcher-icon.ts';
import {importThroughVite} from './import-through-vite.ts';

const {iconFiles} = await importThroughVite<typeof IconFilesModule>(
  new URL('./icon-files.ts', import.meta.url),
);
const {FAVICON_SIZE} = await importThroughVite<typeof FaviconModule>(
  new URL('./favicon.ts', import.meta.url),
);
const {LAUNCHER_ICON_SIZE} = await importThroughVite<typeof LauncherIconModule>(
  new URL('./launcher-icon.ts', import.meta.url),
);

// A theme.css that defines every colour the icons read, each a different grey, and those given as they are given.
function givenThemeCss(colors: Record<string, string>): string {
  const names: string[] = [];
  iconColors(name => {
    names.push(name);
    return '';
  });
  const declarations: string[] = names.map((name, i) => {
    const grey: string = i.toString(16).padStart(2, '0');
    return `--color-${name}: ${colors[name] ?? `#${grey}${grey}${grey}`};`;
  });
  return `:root {\n${declarations.join('\n')}\n}`;
}

type Manifest = {
  background_color: string;
  theme_color: string;
  icons: {src: string; sizes: string; type: string; purpose: string}[];
};

describe('iconFiles', () => {
  it('makes the favicon as an SVG of its art pixels', () => {
    const {texts}: IconFiles = iconFiles(givenThemeCss({}));

    const favicon = texts.find(({name}) => name === 'favicon.svg');
    assert.ok(
      favicon?.text.includes(`viewBox="0 0 ${FAVICON_SIZE} ${FAVICON_SIZE}"`),
    );
  });

  it('makes the launcher icon as PNGs for iOS at 180 px and for the manifest at 192 and 512 px', () => {
    const {pngs}: IconFiles = iconFiles(givenThemeCss({}));

    assert.deepEqual(
      pngs.map(({name, pixels, size}) => ({name, art: pixels.length, size})),
      [
        {name: 'apple-touch-icon.png', art: LAUNCHER_ICON_SIZE, size: 180},
        {name: 'icon-192.png', art: LAUNCHER_ICON_SIZE, size: 192},
        {name: 'icon-512.png', art: LAUNCHER_ICON_SIZE, size: 512},
      ],
    );
  });

  it('makes a manifest that names each launcher PNG for any launcher and as maskable, coloured like the bottom background band', () => {
    const {texts}: IconFiles = iconFiles(
      givenThemeCss({'background-band-0': '#123456'}),
    );

    const manifest = JSON.parse(
      texts.find(({name}) => name === 'manifest.webmanifest')?.text ?? '',
    ) as Manifest;
    assert.equal(manifest.background_color, '#123456');
    assert.equal(manifest.theme_color, '#123456');
    assert.deepEqual(
      manifest.icons.map(
        ({src, sizes, type, purpose}) => `${src} ${sizes} ${type} ${purpose}`,
      ),
      [
        'icon-192.png 192x192 image/png any',
        'icon-192.png 192x192 image/png maskable',
        'icon-512.png 512x512 image/png any',
        'icon-512.png 512x512 image/png maskable',
      ],
    );
  });
});
