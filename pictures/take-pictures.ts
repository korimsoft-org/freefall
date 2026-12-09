import {join} from 'node:path';
import {chromium, type Browser, type Locator, type Page} from 'playwright-core';
import {chromiumPath, VIEWPORT} from '../browser-game/chromium.ts';
import {seedPageRandom} from '../browser-game/seeded-random.ts';
import {framePictureFile, menuPictureFile} from './picture-files.ts';
import type {ShotOptions} from './shot-options.ts';
import {MomentKind, shotTimeline, type Moment} from './timeline.ts';

const CLOCK_INSTALLED: Date = new Date('2026-01-01T00:00:00Z');
// Later than the install, so the clock can jump there: until it is paused it goes on in real time.
const CLOCK_PAUSED: Date = new Date('2026-01-01T00:01:00Z');
const START_WAIT_STEP_MS = 100;
const START_WAIT_LIMIT_MS = 15000;

// The menu waits for the welcome screen, whose timers run on the page's clock, which only this script advances.
async function advanceUntilVisible(page: Page, target: Locator): Promise<void> {
  let waitedMs = 0;
  while (!(await target.isVisible())) {
    if (waitedMs >= START_WAIT_LIMIT_MS) {
      throw new Error(
        `The Start button did not show within ${START_WAIT_LIMIT_MS} ms of game time`,
      );
    }
    await page.clock.runFor(START_WAIT_STEP_MS);
    waitedMs += START_WAIT_STEP_MS;
  }
}

// Disabled animations are shown as they end, so a picture does not depend on when the screenshot happens in real time.
async function savePicture(page: Page, path: string): Promise<string> {
  await page.screenshot({path, animations: 'disabled'});
  return path;
}

async function playTimeline(
  page: Page,
  options: ShotOptions,
  folder: string,
): Promise<string[]> {
  const saved: string[] = [];
  let nowMs = 0;
  let heldKey: string | null = null;
  const moments: Moment[] = shotTimeline({
    frames: options.frames,
    everyMs: options.everyMs,
    steering: options.steering,
  });
  for (const moment of moments) {
    await page.clock.runFor(moment.atMs - nowMs);
    nowMs = moment.atMs;
    if (moment.kind === MomentKind.Picture) {
      saved.push(
        await savePicture(
          page,
          join(folder, framePictureFile(options.name, moment.frame)),
        ),
      );
    } else {
      if (heldKey) {
        await page.keyboard.up(heldKey);
      }
      heldKey = moment.key;
      if (heldKey) {
        await page.keyboard.down(heldKey);
      }
    }
  }
  return saved;
}

export async function takePictures(
  url: string,
  options: ShotOptions,
  folder: string,
): Promise<string[]> {
  const browser: Browser = await chromium.launch({
    executablePath: chromiumPath,
  });
  try {
    const page: Page = await browser.newPage({viewport: VIEWPORT});
    await page.clock.install({time: CLOCK_INSTALLED});
    await page.clock.pauseAt(CLOCK_PAUSED);
    await page.addInitScript(seedPageRandom, options.seed);
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const start: Locator = page.locator('button.start');
    await advanceUntilVisible(page, start);
    const saved: string[] = [];
    if (options.beforeStart) {
      saved.push(
        await savePicture(page, join(folder, menuPictureFile(options.name))),
      );
    }
    await start.click();
    saved.push(...(await playTimeline(page, options, folder)));
    return saved;
  } finally {
    await browser.close();
  }
}
