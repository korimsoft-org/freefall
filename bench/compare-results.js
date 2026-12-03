import { formatNumber } from './table.js';

const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const spread = (values) => Math.max(...values) - Math.min(...values);

function verdict({ better }, base, current, noise) {
    if (better === 'neither' || Math.abs(current - base) <= noise) {
        return '~ noise';
    }
    const higher = current > base;
    return higher === (better === 'higher') ? 'better' : 'worse';
}

// Each side ran several rounds; a difference no larger than how much a side's own rounds differ is noise.
export function compareRows(baseRounds, currentRounds) {
    const names = [...new Set([...baseRounds, ...currentRounds].flat().map(metric => metric.name))];
    return names.map((name) => {
        const valuesOf = (rounds) => rounds.map(round => round.find(metric => metric.name === name)?.value).filter(value => value !== undefined);
        const baseValues = valuesOf(baseRounds);
        const currentValues = valuesOf(currentRounds);
        const metric = [...baseRounds, ...currentRounds].flat().find(each => each.name === name);
        if (baseValues.length === 0 || currentValues.length === 0) {
            return [name, baseValues.length ? formatNumber(median(baseValues)) : '-', currentValues.length ? formatNumber(median(currentValues)) : '-', metric.unit, '', 'only one side'];
        }
        const base = median(baseValues);
        const current = median(currentValues);
        const change = base === 0 ? '' : `${current >= base ? '+' : ''}${((current - base) / base * 100).toFixed(1)} %`;
        const noise = Math.max(spread(baseValues), spread(currentValues));
        return [name, formatNumber(base), formatNumber(current), metric.unit, change, verdict(metric, base, current, noise)];
    });
}
