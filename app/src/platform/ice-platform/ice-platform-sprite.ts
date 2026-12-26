import type {Theme} from '../../theme/theme';
import {aPoint} from 'korimsoft-korimath';
import type {Point} from 'korimsoft-korimath';
import type {ColoredRect} from '../../pixel-art/colored-rect';
import {paintRects} from '../../canvas/canvas';
import {sprite} from '../../pixel-art/sprite-canvas';
import {PlatformSprite} from '../platform-sprite';
import {platformBlock} from '../platform-block';
import {PLATFORM_HEIGHT, PLATFORM_WIDTH} from '../platform';

export const ICE_DEPTH = 3;
export const ICICLES: {x: number; length: number}[] = [
  {x: 3, length: 4},
  {x: 8, length: 2},
  {x: 19, length: 5},
  {x: 24, length: 3},
  {x: 38, length: 2},
  {x: 51, length: 4},
  {x: 56, length: 5},
  {x: 61, length: 2},
  {x: 75, length: 3},
  {x: 87, length: 5},
  {x: 92, length: 3},
];
export const ICE_GLINTS: Point[] = [
  aPoint(13, 2),
  aPoint(14, 1),
  aPoint(16, 2),
  aPoint(17, 1),
  aPoint(45, 2),
  aPoint(46, 1),
  aPoint(69, 2),
  aPoint(70, 1),
  aPoint(72, 2),
  aPoint(73, 1),
];

export function createIcePlatformSprite(theme: Theme): PlatformSprite {
  const w: number = PLATFORM_WIDTH;
  const h: number = PLATFORM_HEIGHT;
  const {frost, face, shade}: Theme['ice'] = theme.ice;
  const ice: ColoredRect[] = [
    {position: aPoint(0, 0), w, h: ICE_DEPTH, color: face},
    {position: aPoint(0, 0), w, h: 1, color: frost},
    {position: aPoint(0, ICE_DEPTH), w, h: 1, color: shade},
  ];
  const icicles: ColoredRect[] = ICICLES.flatMap(({x, length}) => [
    {position: aPoint(x, ICE_DEPTH), w: 1, h: length - 1, color: face},
    {position: aPoint(x + 1, ICE_DEPTH), w: 1, h: length, color: face},
    {position: aPoint(x + 2, ICE_DEPTH), w: 1, h: length - 1, color: shade},
  ]);
  const glints: ColoredRect[] = ICE_GLINTS.map(position => ({
    position,
    w: 1,
    h: 1,
    color: frost,
  }));
  return new PlatformSprite(
    sprite(w, h, ctx =>
      paintRects(ctx, [
        ...platformBlock(theme.platform),
        ...ice,
        ...icicles,
        ...glints,
      ]),
    ),
  );
}
