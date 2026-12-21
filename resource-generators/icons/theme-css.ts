import type {ColorLookup} from '../../app/src/theme/theme.ts';

const COMMENT = /\/\*[\s\S]*?\*\//g;
const DECLARATION = /(--[\w-]+)\s*:\s*([^;]+);/g;
const VARIABLE = /var\((--[\w-]+)\)/g;

// Reads the colours of theme.css where no browser computes them, as for the icon files.
export function themeCssColors(css: string): ColorLookup {
  const values = new Map<string, string>(
    Array.from(
      css.replace(COMMENT, '').matchAll(DECLARATION),
      ([, name, value]) => [name, value.trim()],
    ),
  );
  const valueOf = (name: string): string => {
    const value: string | undefined = values.get(name);
    if (value === undefined) {
      throw new Error(`theme.css does not define ${name}`);
    }
    return value.replace(VARIABLE, (_, inner: string) => valueOf(inner));
  };
  return name => valueOf(`--color-${name}`);
}
