import {mkdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {chromium, type Browser, type Page} from 'playwright-core';
import {createServer, type ViteDevServer} from 'vite';
import {chromiumPath} from '../browser-game/chromium.ts';
import {runCommand} from './command.ts';
import {parseSpriteOptions, type SpriteOptions} from './sprite-options.ts';
import {
  SPRITE_PAGE_GLOBAL,
  type SpritePage,
  type SpriteRequest,
} from './sprite-page/sprite-request.ts';
import {kebabCaseOption, picturesFolder} from './topic.ts';

const SPRITE_PAGE_ROOT: string = new URL('sprite-page', import.meta.url)
  .pathname;
const PNG_DATA_URL_PREFIX = 'data:image/png;base64,';

type PageWindow = Record<string, SpritePage>;

async function spriteNames(page: Page): Promise<string[]> {
  return page.evaluate(
    global => (window as unknown as PageWindow)[global].names(),
    SPRITE_PAGE_GLOBAL,
  );
}

async function spritePng(page: Page, request: SpriteRequest): Promise<Buffer> {
  const dataUrl: string = await page.evaluate(
    ([global, request]) =>
      (window as unknown as PageWindow)[global].pngDataUrl(request),
    [SPRITE_PAGE_GLOBAL, request] as const,
  );
  return Buffer.from(dataUrl.slice(PNG_DATA_URL_PREFIX.length), 'base64');
}

function checkedName(name: string | undefined, names: string[]): string {
  if (name === undefined || !names.includes(name)) {
    const given: string =
      name === undefined
        ? 'No sprite name given'
        : `No sprite is named ${name}`;
    throw new Error(`${given}; the sprites are: ${names.join(', ')}`);
  }
  return name;
}

async function drawSprite(
  url: string,
  options: SpriteOptions,
): Promise<string> {
  const browser: Browser = await chromium.launch({
    executablePath: chromiumPath,
  });
  try {
    const page: Page = await browser.newPage();
    await page.goto(url);
    await page.waitForFunction(global => global in window, SPRITE_PAGE_GLOBAL);
    const name: string = checkedName(options.name, await spriteNames(page));
    const folder: string = picturesFolder(
      kebabCaseOption('topic', options.topic),
    );
    const png: Buffer = await spritePng(page, {
      name,
      text: options.text,
      scale: options.scale,
    });
    mkdirSync(folder, {recursive: true});
    const path: string = join(folder, `${name}.png`);
    writeFileSync(path, png);
    return path;
  } finally {
    await browser.close();
  }
}

await runCommand(async () => {
  const options: SpriteOptions = parseSpriteOptions(process.argv.slice(2));
  const server: ViteDevServer = await createServer({
    configFile: false,
    root: SPRITE_PAGE_ROOT,
    server: {host: '127.0.0.1', port: 0, strictPort: false},
    logLevel: 'warn',
  });
  await server.listen();
  try {
    const url: string = server.resolvedUrls?.local[0] ?? '';
    process.stdout.write(`${await drawSprite(url, options)}\n`);
  } finally {
    await server.close();
  }
});
