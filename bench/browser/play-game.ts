import type { Locator, Page } from 'playwright-core';

export const STEER_MS = 800;
export const STEER_KEYS: (string | null)[] = ['ArrowLeft', 'ArrowRight', null];
export const START_TIMEOUT_MS = 15000;

export type Played<T> = T & { restarts: number };

// A game good enough for the board asks for a name over the menu; Escape skips it.
export async function skipHighScore(page: Page): Promise<void> {
    const highScores: Locator = page.locator('#high-scores');
    if (await highScores.isVisible()) {
        await page.keyboard.press('Escape');
        await highScores.waitFor({ state: 'hidden' });
    }
}

// Starts the game and steers by a fixed pattern for the given time, starting it again whenever it ends.
export async function playGame<T>(page: Page, seconds: number, measure: (play: () => Promise<void>) => Promise<T>): Promise<Played<T>> {
    const start: Locator = page.locator('button.start');
    await start.waitFor({ state: 'visible', timeout: START_TIMEOUT_MS });
    await start.click();
    let restarts = 0;
    const result: T = await measure(async () => {
        const end: number = Date.now() + seconds * 1000;
        for (let step = 0; Date.now() < end; step++) {
            await skipHighScore(page);
            if (await start.isVisible()) {
                await start.click();
                restarts++;
            }
            const key: string | null = STEER_KEYS[step % STEER_KEYS.length];
            if (key) {
                await page.keyboard.down(key);
            }
            await page.waitForTimeout(STEER_MS);
            if (key) {
                await page.keyboard.up(key);
            }
        }
    });
    return { ...result, restarts };
}
