import type { HighScore } from './high-score';

export function rankOf(table: HighScore[], score: number): number | undefined {
    const rank: number = table.findIndex((entry: HighScore) => score > entry.score);
    return rank === -1 ? undefined : rank;
}

export function withEntry(table: HighScore[], rank: number, entry: HighScore): HighScore[] {
    return [...table.slice(0, rank), entry, ...table.slice(rank)].slice(0, table.length);
}
