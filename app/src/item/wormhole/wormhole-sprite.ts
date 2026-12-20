import type {Theme} from '../../theme/theme';
import {gridSprite} from '../../pixel-art/sprite-canvas';
import {PlacedSprite} from '../../pixel-art/board-sprite';
import {wormholePixels} from './wormhole-pixels';

export function createWormholeSprite(theme: Theme): PlacedSprite {
  return new PlacedSprite(gridSprite(wormholePixels(theme)));
}
