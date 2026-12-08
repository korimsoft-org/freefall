import type {HighScore} from './high-score';
import {HighScoreTable} from './high-score-table';

export const HIGH_SCORES_STORAGE_KEY = 'freefall.high-scores';

function isHighScore(value: unknown): value is HighScore {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const entry: Partial<Record<keyof HighScore, unknown>> = value;
  return (
    typeof entry.name === 'string' &&
    typeof entry.score === 'number' &&
    Number.isFinite(entry.score)
  );
}

function isHighScoreList(value: unknown): value is HighScore[] {
  return Array.isArray(value) && value.every(isHighScore);
}

function byScoreDescending(a: HighScore, b: HighScore): number {
  return b.score - a.score;
}

function fitToDefaultScoreList(
  stored: HighScore[],
  defaults: HighScore[],
): HighScore[] {
  return [...stored, ...defaults.slice(stored.length)]
    .sort(byScoreDescending)
    .slice(0, defaults.length);
}

export function loadHighScores(defaults: HighScore[]): HighScoreTable {
  try {
    const stored: string | null = localStorage.getItem(HIGH_SCORES_STORAGE_KEY);
    const table: unknown = stored === null ? undefined : JSON.parse(stored);
    return new HighScoreTable(
      isHighScoreList(table)
        ? fitToDefaultScoreList(table, defaults)
        : defaults,
    );
  } catch {
    // Storage can be switched off (private browsing) or hold text that is not JSON; the defaults still give a board.
    return new HighScoreTable(defaults);
  }
}

export function saveHighScores(table: HighScoreTable): void {
  try {
    localStorage.setItem(
      HIGH_SCORES_STORAGE_KEY,
      JSON.stringify(table.entries),
    );
  } catch {
    // Without storage the board lasts until the page reloads.
  }
}
