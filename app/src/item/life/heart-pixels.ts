import type {Theme} from '../../theme/theme';
import type {PixelGrid} from '../../pixel-art/pixel-art';
import {HEART} from './heart-shape';

export function heartPixels(theme: Theme): PixelGrid {
  const {outline, face, shade, shine} = theme.life;
  const colors: Record<string, string | null> = {
    '.': null,
    O: outline,
    F: face,
    D: shade,
    S: shine,
  };
  return HEART.map(row => [...row].map(cell => colors[cell]));
}
