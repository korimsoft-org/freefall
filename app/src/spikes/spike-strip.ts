import type { ColoredRect } from '../pixel-art/colored-rect';
import type { Theme } from '../theme/theme';

// One spike pointing down from its base at the top: b base, l lit, s shaded, t tip, . empty.
// Its 6 pixels repeat across the strip, so the spikes stand side by side like the teeth of a saw.
export const SPIKE_PATTERN = [
    'bbbbbb',
    'lllsss',
    '.llss.',
    '..ts..',
];

export const SPIKE_ART_HEIGHT = SPIKE_PATTERN.length;

export function spikeStrip(width: number, theme: Theme): ColoredRect[] {
    const { base, light, shade, tip } = theme.spike;
    const colors: Record<string, string> = { b: base, l: light, s: shade, t: tip };
    return SPIKE_PATTERN.flatMap((row, y) => Array.from({ length: width }, (_, x) => row[x % row.length])
        .flatMap((pixel, x) => pixel in colors ? [{ position: { x, y }, w: 1, h: 1, color: colors[pixel] }] : []));
}
