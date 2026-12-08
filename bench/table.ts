export type Row = string[];

// Plain text columns: the first left-aligned, the others right-aligned.
export function formatTable(header: Row, rows: Row[]): string {
  const widths: number[] = header.map((_, column) =>
    Math.max(...[header, ...rows].map(row => row[column].length)),
  );
  const line = (row: Row): string =>
    row
      .map((cell, column) =>
        column === 0
          ? cell.padEnd(widths[column])
          : cell.padStart(widths[column]),
      )
      .join('  ');
  return [
    line(header),
    widths.map(width => '-'.repeat(width)).join('  '),
    ...rows.map(line),
  ].join('\n');
}

export const formatNumber = (value: number): string => value.toFixed(2);
