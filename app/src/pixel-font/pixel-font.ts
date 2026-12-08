import {GLYPH_HEIGHT, GLYPHS} from './pixel-font-glyphs';

export const GLYPH_GAP = 1;
const UNKNOWN = '?';
const INK = 'O';

export type TextMask = boolean[][];

export function glyphFor(char: string): string[] {
  return GLYPHS[char.toUpperCase()] ?? GLYPHS[UNKNOWN];
}

export function textMask(text: string): TextMask {
  const glyphs: string[][] = [...text].map(glyphFor);
  return Array.from({length: GLYPH_HEIGHT}, (_, y) =>
    [...glyphs.map(glyph => glyph[y]).join('.'.repeat(GLYPH_GAP))].map(
      pixel => pixel === INK,
    ),
  );
}

export function textWidth(text: string): number {
  return textMask(text)[0].length;
}
