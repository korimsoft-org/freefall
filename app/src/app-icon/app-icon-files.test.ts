import {appIconColors} from './app-icon-colors';
import {appIconFiles, type AppIconFiles} from './app-icon-files';
import {FAVICON_SIZE} from './favicon';
import {LAUNCHER_ICON_SIZE} from './launcher-icon';

// A theme.css that defines every colour the icons read, each a different grey, and those given as they are given.
function givenThemeCss(colors: Record<string, string>): string {
  const names: string[] = [];
  appIconColors(name => {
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

describe('appIconFiles', () => {
  it('makes the favicon as an SVG of its art pixels', () => {
    const {texts}: AppIconFiles = appIconFiles(givenThemeCss({}));

    const favicon = texts.find(({name}) => name === 'favicon.svg');
    expect(favicon?.text).toContain(
      `viewBox="0 0 ${FAVICON_SIZE} ${FAVICON_SIZE}"`,
    );
  });

  it('makes the launcher icon as PNGs for iOS at 180 px and for the manifest at 192 and 512 px', () => {
    const {pngs}: AppIconFiles = appIconFiles(givenThemeCss({}));

    expect(
      pngs.map(({name, pixels, size}) => ({name, art: pixels.length, size})),
    ).toEqual([
      {name: 'apple-touch-icon.png', art: LAUNCHER_ICON_SIZE, size: 180},
      {name: 'icon-192.png', art: LAUNCHER_ICON_SIZE, size: 192},
      {name: 'icon-512.png', art: LAUNCHER_ICON_SIZE, size: 512},
    ]);
  });

  it('makes a manifest that names each launcher PNG for any launcher and as maskable, coloured like the bottom background band', () => {
    const {texts}: AppIconFiles = appIconFiles(
      givenThemeCss({'background-band-0': '#123456'}),
    );

    const manifest = JSON.parse(
      texts.find(({name}) => name === 'manifest.webmanifest')?.text ?? '',
    ) as Manifest;
    expect(manifest.background_color).toBe('#123456');
    expect(manifest.theme_color).toBe('#123456');
    expect(
      manifest.icons.map(
        ({src, sizes, type, purpose}) => `${src} ${sizes} ${type} ${purpose}`,
      ),
    ).toEqual([
      'icon-192.png 192x192 image/png any',
      'icon-192.png 192x192 image/png maskable',
      'icon-512.png 512x512 image/png any',
      'icon-512.png 512x512 image/png maskable',
    ]);
  });
});
