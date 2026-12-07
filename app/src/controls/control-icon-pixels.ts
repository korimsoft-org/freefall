import type { Theme } from '../theme/theme';
import { pixelGridToSvg, type PixelGrid } from '../pixel-art/pixel-art';

export const ControlIcon = {
    left: 'left',
    right: 'right',
    pause: 'pause',
} as const;

export type ControlIcon = typeof ControlIcon[keyof typeof ControlIcon];

const LEFT_ARROW = [
    '....#.....',
    '...##.....',
    '..###.....',
    '.#########',
    '##########',
    '.#########',
    '..###.....',
    '...##.....',
    '....#.....',
];

const PAUSE = [
    '###....###',
    '###....###',
    '###....###',
    '###....###',
    '###....###',
    '###....###',
    '###....###',
    '###....###',
    '###....###',
];

const mirrored = (rows: string[]): string[] => rows.map(row => [...row].reverse().join(''));

const FACES: Record<ControlIcon, string[]> = {
    left: LEFT_ARROW,
    right: mirrored(LEFT_ARROW),
    pause: PAUSE,
};

// The shadow falls one art pixel down and to the right, as the shadow of the menu's text does.
export function controlIconPixels(icon: ControlIcon, theme: Theme): PixelGrid {
    const face: string[] = FACES[icon];
    const isFace = (x: number, y: number): boolean => face[y]?.[x] === '#';
    const width: number = face[0].length + 1;
    const height: number = face.length + 1;
    return Array.from({ length: height }, (_, y) => Array.from({ length: width }, (_, x) => {
        if (isFace(x, y)) {
            return theme.touchIcon.face;
        }
        return isFace(x - 1, y - 1) ? theme.touchIcon.shadow : null;
    }));
}

export function controlIconSvg(icon: ControlIcon, theme: Theme): string {
    return pixelGridToSvg(controlIconPixels(icon, theme));
}
