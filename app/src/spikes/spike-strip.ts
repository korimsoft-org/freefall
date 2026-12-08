import type {ColoredRect} from '../pixel-art/colored-rect';
import type {Theme} from '../theme/theme';
import {gridRects} from '../pixel-art/pixel-art';

// One spike pointing down from its base at the top: b base, l lit, s shaded, t tip, . empty.
// Its 12 pixels repeat across the strip, so the spikes stand side by side like the teeth of a saw.
const SPIKE_PATTERN = [
  'bbbbbbbbbbbb',
  'llllllssssss',
  '.lllllsssss.',
  '..llllssss..',
  '...lllsss...',
  '....llss....',
  '.....ts.....',
  '.....tt.....',
];

export const SPIKE_ART_HEIGHT = SPIKE_PATTERN.length;

export function spikeStrip(width: number, theme: Theme): ColoredRect[] {
  const {base, light, shade, tip} = theme.spike;
  const colors: Record<string, string> = {b: base, l: light, s: shade, t: tip};
  return gridRects(
    SPIKE_PATTERN.map(row =>
      Array.from(
        {length: width},
        (_, x) => colors[row[x % row.length]] ?? null,
      ),
    ),
  );
}
