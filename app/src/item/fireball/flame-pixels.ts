import type {Theme} from '../../theme/theme';
import type {PixelGrid} from '../../pixel-art/pixel-art';
import {FLAME} from './flame-shape';

export function flamePixels(theme: Theme): PixelGrid {
  const {outline, red, orange, yellow} = theme.flame;
  const colors: Record<string, string | null> = {
    '.': null,
    O: outline,
    R: red,
    A: orange,
    Y: yellow,
  };
  return FLAME.map(row => [...row].map(cell => colors[cell]));
}
