import type {HighScore} from './high-score';

export class HighScoreTable {
  private readonly rows: readonly HighScore[];

  constructor(rows: readonly HighScore[]) {
    this.rows = rows;
  }

  get entries(): readonly HighScore[] {
    return this.rows;
  }

  findRankOfScore(score: number): number | undefined {
    const rank: number = this.rows.findIndex(
      (entry: HighScore) => score > entry.score,
    );
    return rank === -1 ? undefined : rank;
  }

  addEntryToHighScores(rank: number, entry: HighScore): HighScoreTable {
    return new HighScoreTable(
      [...this.rows.slice(0, rank), entry, ...this.rows.slice(rank)].slice(
        0,
        this.rows.length,
      ),
    );
  }
}
