import type { Locator, Page } from 'playwright-core';
import { skipEnteringHighScore, START_TIMEOUT_MS, STEER_KEYS, STEER_MS } from '../play-game.ts';

const PAUSE_KEY = 'Escape';

async function steer(page: Page): Promise<void> {
    for (const key of STEER_KEYS) {
        if (key) {
            await page.keyboard.down(key);
        }
        await page.waitForTimeout(STEER_MS);
        if (key) {
            await page.keyboard.up(key);
        }
    }
}

// The bot never loses, so each game is ended through Pause and Quit, which tears it down like a lost one.
export async function playGames(page: Page, games: number, afterGame: (game: number) => Promise<void>): Promise<void> {
    const start: Locator = page.locator('button.start');
    const quit: Locator = page.locator('button.quit');
    for (let game = 1; game <= games; game++) {
        await start.waitFor({ state: 'visible', timeout: START_TIMEOUT_MS });
        await start.click();
        await steer(page);
        await page.keyboard.press(PAUSE_KEY);
        await quit.click();
        await skipEnteringHighScore(page);
        await start.waitFor({ state: 'visible', timeout: START_TIMEOUT_MS });
        await afterGame(game);
    }
}
