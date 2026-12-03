const STEER_MS = 800;
const STEER_KEYS = ['ArrowLeft', 'ArrowRight', null];
const START_TIMEOUT_MS = 15000;

// Starts the game and steers by a fixed pattern for the given time, starting it again whenever it ends.
export async function playGame(page, seconds, measure) {
    const start = page.locator('button.start');
    await start.waitFor({ state: 'visible', timeout: START_TIMEOUT_MS });
    await start.click();
    let restarts = 0;
    const result = await measure(async () => {
        const end = Date.now() + seconds * 1000;
        for (let step = 0; Date.now() < end; step++) {
            if (await start.isVisible()) {
                await start.click();
                restarts++;
            }
            const key = STEER_KEYS[step % STEER_KEYS.length];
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
