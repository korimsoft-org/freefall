import type { HighScore } from './high-score';

export const HIGH_SCORES_STORAGE_KEY = 'freefall.high-scores';

function isHighScore(value: unknown): value is HighScore {
    if (typeof value !== 'object' || value === null) {
        return false;
    }
    const entry: Partial<Record<keyof HighScore, unknown>> = value;
    return typeof entry.name === 'string' && typeof entry.score === 'number' && Number.isFinite(entry.score);
}

function isTableLike(value: unknown, defaults: HighScore[]): value is HighScore[] {
    return Array.isArray(value) && value.length === defaults.length && value.every(isHighScore);
}

export function loadHighScores(defaults: HighScore[]): HighScore[] {
    try {
        const stored: string | null = localStorage.getItem(HIGH_SCORES_STORAGE_KEY);
        const table: unknown = stored === null ? undefined : JSON.parse(stored);
        return isTableLike(table, defaults) ? table : defaults;
    } catch {
        // Storage can be switched off (private browsing) or hold text that is not JSON; the defaults still give a board.
        return defaults;
    }
}

export function saveHighScores(table: HighScore[]): void {
    try {
        localStorage.setItem(HIGH_SCORES_STORAGE_KEY, JSON.stringify(table));
    } catch {
        // Without storage the board lasts until the page reloads.
    }
}
