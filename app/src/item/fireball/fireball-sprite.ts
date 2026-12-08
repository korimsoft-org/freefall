import type { Theme } from '../../theme/theme';
import { gridSprite } from '../../pixel-art/sprite-canvas';
import { PlacedSprite } from '../../pixel-art/board-sprite';
import { flamePixels } from './flame-pixels';

export function createFireballSprite(theme: Theme): PlacedSprite {
    return new PlacedSprite(gridSprite(flamePixels(theme)));
}
