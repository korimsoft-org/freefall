import type { Theme } from '../../theme/theme';

const HEART = [
    '...OOOO....OOOO...',
    '..OSSFFO..OFFFFO..',
    '.OSSSFFFOOFFFFFDO.',
    'OSSFFFFFFFFFFFFFDO',
    'OSFFFFFFFFFFFFFFDO',
    'OSFFFFFFFFFFFFFFDO',
    'OFFFFFFFFFFFFFFFDO',
    'OFFFFFFFFFFFFFFDDO',
    '.OFFFFFFFFFFFFFDO.',
    '..OFFFFFFFFFFFDO..',
    '...OFFFFFFFFFDO...',
    '....OFFFFFFFDO....',
    '.....OFFFFFDO.....',
    '......OFFFDO......',
    '.......OFDO.......',
    '........OO........',
];

export function heartPixels(theme: Theme): (string | null)[][] {
    const { outline, face, shade, shine } = theme.life;
    const colors: Record<string, string | null> = { '.': null, O: outline, F: face, D: shade, S: shine };
    return HEART.map(row => [...row].map(cell => colors[cell]));
}
