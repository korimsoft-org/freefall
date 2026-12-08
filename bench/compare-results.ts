import {Better, type Metric} from './metric.ts';
import {formatNumber, type Row} from './table.ts';
import {median} from './statistics.ts';

export const Verdict = {
  Better: 'better',
  Worse: 'worse',
  Noise: '~ noise',
  OneSide: 'only one side',
} as const;

export type Verdict = (typeof Verdict)[keyof typeof Verdict];

const spread = (values: number[]): number =>
  Math.max(...values) - Math.min(...values);

function verdict(
  better: Better,
  base: number,
  current: number,
  noise: number,
): Verdict {
  if (better === Better.Neither || Math.abs(current - base) <= noise) {
    return Verdict.Noise;
  }
  const higher: boolean = current > base;
  return higher === (better === Better.Higher) ? Verdict.Better : Verdict.Worse;
}

function change(base: number, current: number): string {
  if (base === 0) {
    return '';
  }
  const percent: number = ((current - base) / base) * 100;
  return `${percent >= 0 ? '+' : ''}${percent.toFixed(1)} %`;
}

// Each side ran several rounds; a difference no larger than how much a side's own rounds differ is noise.
export function compareRows(
  baseRounds: Metric[][],
  currentRounds: Metric[][],
): Row[] {
  const all: Metric[] = [...baseRounds, ...currentRounds].flat();
  const names: string[] = [...new Set(all.map(metric => metric.name))];
  return names.map(name => {
    const valuesOf = (rounds: Metric[][]): number[] =>
      rounds.flatMap(round =>
        round
          .filter(metric => metric.name === name)
          .map(metric => metric.value),
      );
    const baseValues: number[] = valuesOf(baseRounds);
    const currentValues: number[] = valuesOf(currentRounds);
    const {unit, better}: Metric = all.find(
      metric => metric.name === name,
    ) as Metric;
    const shown = (values: number[]): string =>
      values.length ? formatNumber(median(values)) : '-';
    if (baseValues.length === 0 || currentValues.length === 0) {
      return [
        name,
        shown(baseValues),
        shown(currentValues),
        unit,
        '',
        Verdict.OneSide,
      ];
    }
    const base: number = median(baseValues);
    const current: number = median(currentValues);
    const noise: number = Math.max(spread(baseValues), spread(currentValues));
    return [
      name,
      formatNumber(base),
      formatNumber(current),
      unit,
      change(base, current),
      verdict(better, base, current, noise),
    ];
  });
}
