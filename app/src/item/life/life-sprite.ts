import type { Theme } from '../../theme/theme';
import { gridSprite, PlacedSprite } from '../../pixel-art/sprite-canvas';
import { heartPixels } from './heart-pixels';

export function createLifeSprite(theme: Theme): PlacedSprite {
    return new PlacedSprite(gridSprite(heartPixels(theme)));
}
