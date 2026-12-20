import type {Theme} from '../../theme/theme';
import type {PixelGrid} from '../../pixel-art/pixel-art';
import {SWIRL} from './wormhole-item-shape';

export function wormholeItemPixels(theme: Theme): PixelGrid {
  const {rim, arm, armShade, core} = theme.wormhole;
  const colors: Record<string, string | null> = {
    '.': null,
    L: rim,
    V: arm,
    P: armShade,
    K: core,
  };
  return SWIRL.map(row => [...row].map(cell => colors[cell]));
}
