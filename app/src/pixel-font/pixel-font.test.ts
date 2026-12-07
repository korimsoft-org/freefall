import { glyphFor, textMask, textWidth } from './pixel-font';
import { GLYPH_HEIGHT, GLYPHS } from './pixel-font-glyphs';

function asRows(mask: boolean[][]): string[] {
    return mask.map(row => row.map(inked => inked ? 'O' : '.').join(''));
}

describe('pixel font', () => {
    it('has glyphs all 7 rows high, each row as wide as the glyph\'s first', () => {
        for (const glyph of Object.values(GLYPHS)) {
            expect(glyph).toHaveLength(GLYPH_HEIGHT);
            expect(new Set(glyph.map(row => row.length)).size).toBe(1);
        }
    });

    it('draws a lowercase letter as its capital', () => {
        expect(glyphFor('a')).toBe(GLYPHS['A']);
    });

    it('draws a character it has no glyph for as a question mark', () => {
        expect(glyphFor('%')).toBe(GLYPHS['?']);
    });

    it('measures "+500" as four 5 px glyphs with a 1 px gap between each: 23 px', () => {
        expect(textWidth('+500')).toBe(23);
    });

    it('lays the glyphs out side by side, a blank column between each', () => {
        const rows: string[] = asRows(textMask('-1'));

        expect(rows).toEqual([
            '.......O.',
            '......OO.',
            '.......O.',
            'OOOOO..O.',
            '.......O.',
            '.......O.',
            '......OOO',
        ]);
    });
});
