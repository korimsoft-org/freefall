import type {Theme} from '../../theme/theme';
import {gridSprite} from '../../pixel-art/sprite-canvas';
import {PlacedSprite} from '../../pixel-art/board-sprite';
import {wormholeItemPixels} from './wormhole-item-pixels';

export function createWormholeItemSprite(theme: Theme): PlacedSprite {
  return new PlacedSprite(gridSprite(wormholeItemPixels(theme)));
}
