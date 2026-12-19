import {aPoint} from 'korimsoft-korimath';
import type {Theme} from '../theme/theme';
import type {ColoredRect} from '../pixel-art/colored-rect';
import {PLATFORM_HEIGHT, PLATFORM_WIDTH} from './platform';

export function platformBlock({
  face,
  top,
  shadow,
}: Theme['platform']): ColoredRect[] {
  const w: number = PLATFORM_WIDTH;
  const h: number = PLATFORM_HEIGHT;
  return [
    {position: aPoint(0, 0), w, h, color: face},
    {position: aPoint(0, 0), w: 1, h, color: top},
    {position: aPoint(0, h - 1), w, h: 1, color: shadow},
    {position: aPoint(w - 1, 0), w: 1, h, color: shadow},
  ];
}
