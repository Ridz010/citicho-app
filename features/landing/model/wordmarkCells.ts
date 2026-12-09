const filledMark = "#";

const wordmarkGlyphs: readonly (readonly string[])[] = [
  [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."],
  ["...", "...", "##.", ".#.", ".#.", ".#.", "###"],
  [".#..", ".#..", "####", ".#..", ".#..", ".#..", "..##"],
  [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."],
  ["#...", "#...", "###.", "#..#", "#..#", "#..#", "#..#"],
  ["....", "....", ".##.", "#..#", "#..#", "#..#", ".##."],
];

const glyphGapColumns = 1;
const escapedCellGlyphIndex = 1;
const escapedCellColumn = 1;
const escapedCellRow = 0;

export const wordmarkGeometry = {
  cellSize: 24,
  cellPitch: 32,
  cellRadius: 8,
  escapedCellTurnDeg: -12,
  rows: wordmarkGlyphs[0].length,
} as const;

export interface WordmarkCell {
  id: string;
  column: number;
  row: number;
  x: number;
  y: number;
}

function toCell(column: number, row: number): WordmarkCell {
  return {
    id: `${column}-${row}`,
    column,
    row,
    x: column * wordmarkGeometry.cellPitch,
    y: row * wordmarkGeometry.cellPitch,
  };
}

function buildWordmark() {
  const cells: WordmarkCell[] = [];
  let escapedCell = toCell(0, 0);
  let columnOffset = 0;

  wordmarkGlyphs.forEach((glyph, glyphIndex) => {
    glyph.forEach((line, row) => {
      [...line].forEach((mark, column) => {
        if (mark === filledMark) {
          cells.push(toCell(columnOffset + column, row));
        }
      });
    });
    if (glyphIndex === escapedCellGlyphIndex) {
      escapedCell = toCell(columnOffset + escapedCellColumn, escapedCellRow);
    }
    columnOffset += glyph[0].length + glyphGapColumns;
  });

  const columns = columnOffset - glyphGapColumns;
  const gap = wordmarkGeometry.cellPitch - wordmarkGeometry.cellSize;

  return {
    cells,
    escapedCell,
    width: columns * wordmarkGeometry.cellPitch - gap,
    height: wordmarkGeometry.rows * wordmarkGeometry.cellPitch - gap,
  };
}

export const wordmark = buildWordmark();
