import type { Theme } from '../../theme/theme';
import { gridSprite } from '../../pixel-art/sprite-canvas';
import { PlacedSprite } from '../../pixel-art/board-sprite';
import { heartPixels } from './heart-pixels';

export function createLifeSprite(theme: Theme): PlacedSprite {
    return new PlacedSprite(gridSprite(heartPixels(theme)));
}
