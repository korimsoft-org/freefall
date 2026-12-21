import {aPoint} from 'korimsoft-korimath';
import type {Theme} from '../theme/theme';
import type {ColoredRect} from '../pixel-art/colored-rect';
import type {Size} from '../geometry/geometry';
import {aSize} from '../geometry/size';
import {PLATFORM_HEIGHT, PLATFORM_WIDTH} from './platform';

export function platformBlock(
  {face, top, shadow}: Theme['platform'],
  {width: w, height: h}: Size = aSize(PLATFORM_WIDTH, PLATFORM_HEIGHT),
): ColoredRect[] {
  return [
    {position: aPoint(0, 0), w, h, color: face},
    {position: aPoint(0, 0), w: 1, h, color: top},
    {position: aPoint(0, h - 1), w, h: 1, color: shadow},
    {position: aPoint(w - 1, 0), w: 1, h, color: shadow},
  ];
}
