export type HighScore = {
    name: string,
    score: number,
};

export function aHighScore(name: string, score: number): HighScore {
    return { name, score };
}
