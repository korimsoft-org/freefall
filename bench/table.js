// Plain text columns: the first left-aligned, the others right-aligned.
export function formatTable(header, rows) {
    const widths = header.map((_, column) => Math.max(...[header, ...rows].map(row => String(row[column]).length)));
    const line = (row) => row.map((cell, column) => column === 0
        ? String(cell).padEnd(widths[column])
        : String(cell).padStart(widths[column])).join('  ');
    return [line(header), widths.map(width => '-'.repeat(width)).join('  '), ...rows.map(line)].join('\n');
}

export const formatNumber = (value) => value.toFixed(2);
