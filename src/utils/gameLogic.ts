import { Block, GridType } from '../types';

export const SHAPES_POOL = [
  // 1x1 Dot
  {
    shape: [[1]],
    colorName: 'Amber',
    colorClass: 'bg-amber-500 border-amber-600 text-amber-950',
    shadowClass: 'shadow-amber-500/20'
  },
  // 1x2 Horizontal Bar
  {
    shape: [[1, 1]],
    colorName: 'Emerald',
    colorClass: 'bg-emerald-500 border-emerald-600 text-emerald-950',
    shadowClass: 'shadow-emerald-500/20'
  },
  // 1x2 Vertical Bar
  {
    shape: [[1], [1]],
    colorName: 'Emerald',
    colorClass: 'bg-emerald-500 border-emerald-600 text-emerald-950',
    shadowClass: 'shadow-emerald-500/20'
  },
  // 1x3 Horizontal Bar
  {
    shape: [[1, 1, 1]],
    colorName: 'Teal',
    colorClass: 'bg-teal-500 border-teal-600 text-teal-950',
    shadowClass: 'shadow-teal-500/20'
  },
  // 1x3 Vertical Bar
  {
    shape: [[1], [1], [1]],
    colorName: 'Teal',
    colorClass: 'bg-teal-500 border-teal-600 text-teal-950',
    shadowClass: 'shadow-teal-500/20'
  },
  // 1x4 Horizontal Bar
  {
    shape: [[1, 1, 1, 1]],
    colorName: 'Cyan',
    colorClass: 'bg-cyan-500 border-cyan-600 text-cyan-950',
    shadowClass: 'shadow-cyan-500/20'
  },
  // 1x4 Vertical Bar
  {
    shape: [[1], [1], [1], [1]],
    colorName: 'Cyan',
    colorClass: 'bg-cyan-500 border-cyan-600 text-cyan-950',
    shadowClass: 'shadow-cyan-500/20'
  },
  // 1x5 Horizontal Bar
  {
    shape: [[1, 1, 1, 1, 1]],
    colorName: 'Sky',
    colorClass: 'bg-sky-500 border-sky-600 text-sky-950',
    shadowClass: 'shadow-sky-500/20'
  },
  // 1x5 Vertical Bar
  {
    shape: [[1], [1], [1], [1], [1]],
    colorName: 'Sky',
    colorClass: 'bg-sky-500 border-sky-600 text-sky-950',
    shadowClass: 'shadow-sky-500/20'
  },
  // 2x2 Square
  {
    shape: [
      [1, 1],
      [1, 1]
    ],
    colorName: 'Indigo',
    colorClass: 'bg-indigo-500 border-indigo-600 text-indigo-950',
    shadowClass: 'shadow-indigo-500/20'
  },
  // 3x3 Square
  {
    shape: [
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1]
    ],
    colorName: 'Violet',
    colorClass: 'bg-violet-500 border-violet-600 text-violet-950',
    shadowClass: 'shadow-violet-500/20'
  },
  // Corner 2x2 (L-shape small)
  {
    shape: [
      [1, 1],
      [1, 0]
    ],
    colorName: 'Lime',
    colorClass: 'bg-lime-500 border-lime-600 text-lime-950',
    shadowClass: 'shadow-lime-500/20'
  },
  // L-shape 3x3
  {
    shape: [
      [1, 0, 0],
      [1, 0, 0],
      [1, 1, 1]
    ],
    colorName: 'Fuchsia',
    colorClass: 'bg-fuchsia-500 border-fuchsia-600 text-fuchsia-950',
    shadowClass: 'shadow-fuchsia-500/20'
  },
  // J-shape 3x3
  {
    shape: [
      [0, 0, 1],
      [0, 0, 1],
      [1, 1, 1]
    ],
    colorName: 'Pink',
    colorClass: 'bg-pink-500 border-pink-600 text-pink-950',
    shadowClass: 'shadow-pink-500/20'
  },
  // T-shape 3x3
  {
    shape: [
      [1, 1, 1],
      [0, 1, 0],
      [0, 1, 0]
    ],
    colorName: 'Rose',
    colorClass: 'bg-rose-500 border-rose-600 text-rose-950',
    shadowClass: 'shadow-rose-500/20'
  },
  // Z-shape 3x3
  {
    shape: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0]
    ],
    colorName: 'Orange',
    colorClass: 'bg-orange-500 border-orange-600 text-orange-950',
    shadowClass: 'shadow-orange-500/20'
  },
  // Plus sign (+)
  {
    shape: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 1, 0]
    ],
    colorName: 'Red',
    colorClass: 'bg-red-500 border-red-600 text-red-950',
    shadowClass: 'shadow-red-500/20'
  }
];

// Generate an empty 8x8 grid
export function createEmptyGrid(size: number = 8): GridType {
  return Array.from({ length: size }, () => Array(size).fill(null));
}

// Generate a random block with a unique ID
export function generateRandomBlock(): Block {
  const template = SHAPES_POOL[Math.floor(Math.random() * SHAPES_POOL.length)];
  const id = Math.random().toString(36).substring(2, 9);
  const height = template.shape.length;
  const width = template.shape[0].length;

  return {
    id,
    shape: JSON.parse(JSON.stringify(template.shape)),
    colorClass: template.colorClass,
    colorName: template.colorName,
    shadowClass: template.shadowClass,
    width,
    height
  };
}

// Generate set of 3 blocks
export function generateBlockSet(): Block[] {
  return [generateRandomBlock(), generateRandomBlock(), generateRandomBlock()];
}

// Rotate matrix 90 degrees clockwise
export function rotateMatrix(matrix: number[][]): number[][] {
  const n = matrix.length;
  const m = matrix[0].length;
  const result: number[][] = Array.from({ length: m }, () => Array(n).fill(0));
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < m; c++) {
      result[c][n - 1 - r] = matrix[r][c];
    }
  }
  return result;
}

// Rotate block helper
export function rotateBlock(block: Block): Block {
  const newShape = rotateMatrix(block.shape);
  return {
    ...block,
    shape: newShape,
    width: newShape[0].length,
    height: newShape.length
  };
}

// Check if block can be placed on the grid with top-left corner at (startRow, startCol)
export function canPlaceBlock(
  grid: GridType,
  blockShape: number[][],
  startRow: number,
  startCol: number
): boolean {
  const gridSize = grid.length;
  const blockHeight = blockShape.length;
  const blockWidth = blockShape[0].length;

  // Check boundaries
  if (startRow < 0 || startRow + blockHeight > gridSize) return false;
  if (startCol < 0 || startCol + blockWidth > gridSize) return false;

  for (let r = 0; r < blockHeight; r++) {
    for (let c = 0; c < blockWidth; c++) {
      if (blockShape[r][c] === 1) {
        // Cell is filled in the block, check if cell on grid is already occupied
        if (grid[startRow + r][startCol + c] !== null) {
          return false;
        }
      }
    }
  }

  return true;
}

// Place block and return the new grid
export function placeBlockOnGrid(
  grid: GridType,
  blockShape: number[][],
  startRow: number,
  startCol: number,
  colorClass: string
): GridType {
  // Deep clone grid
  const newGrid = grid.map(row => [...row]);
  const blockHeight = blockShape.length;
  const blockWidth = blockShape[0].length;

  for (let r = 0; r < blockHeight; r++) {
    for (let c = 0; c < blockWidth; c++) {
      if (blockShape[r][c] === 1) {
        newGrid[startRow + r][startCol + c] = colorClass;
      }
    }
  }

  return newGrid;
}

// Checks for complete rows and columns, clears them, settles them
// Returns { newGrid, linesCleared, clearedRows, clearedCols, cascades }
export function handleClearsAndCascade(
  grid: GridType,
  gravityEnabled: boolean = true
): {
  newGrid: GridType;
  clearedRows: number[];
  clearedCols: number[];
  linesCleared: number;
} {
  const gridSize = grid.length;
  const clearedRows: number[] = [];
  const clearedCols: number[] = [];

  // Identify full rows
  for (let r = 0; r < gridSize; r++) {
    let isRowFull = true;
    for (let c = 0; c < gridSize; c++) {
      if (grid[r][c] === null) {
        isRowFull = false;
        break;
      }
    }
    if (isRowFull) {
      clearedRows.push(r);
    }
  }

  // Identify full columns
  for (let c = 0; c < gridSize; c++) {
    let isColFull = true;
    for (let r = 0; r < gridSize; r++) {
      if (grid[r][c] === null) {
        isColFull = false;
        break;
      }
    }
    if (isColFull) {
      clearedCols.push(c);
    }
  }

  const linesCleared = clearedRows.length + clearedCols.length;
  if (linesCleared === 0) {
    return { newGrid: grid, clearedRows, clearedCols, linesCleared };
  }

  // First, nullify all cells in cleared rows and columns to prevent visual glitches
  let tempGrid = grid.map(row => [...row]);

  clearedRows.forEach(r => {
    for (let c = 0; c < gridSize; c++) {
      tempGrid[r][c] = null;
    }
  });

  clearedCols.forEach(c => {
    for (let r = 0; r < gridSize; r++) {
      tempGrid[r][c] = null;
    }
  });

  // Apply gravity: "Blocks above row settle down, filling the space"
  if (gravityEnabled && clearedRows.length > 0) {
    // We can do gravity row-by-row from bottom to top, or we can compress columns.
    // Let's do it column by column: For each column, pull down any non-null blocks
    // to fill any vertical null spaces.
    // This is the most natural definition of gravity-settling in an 8x8 space!
    const finalGrid = createEmptyGrid(gridSize);
    for (let c = 0; c < gridSize; c++) {
      // Collect all non-null blocks in this column
      const columnBlocks: (string | null)[] = [];
      for (let r = 0; r < gridSize; r++) {
        if (tempGrid[r][c] !== null) {
          columnBlocks.push(tempGrid[r][c]);
        }
      }

      // Fill from the bottom (index gridSize - 1) up to 0
      let targetRow = gridSize - 1;
      while (columnBlocks.length > 0) {
        const blockColor = columnBlocks.pop();
        finalGrid[targetRow][c] = blockColor || null;
        targetRow--;
      }
    }
    tempGrid = finalGrid;
  }

  return {
    newGrid: tempGrid,
    clearedRows,
    clearedCols,
    linesCleared
  };
}

// Check if a block has ANY valid placement on the board
export function hasValidPlacement(grid: GridType, block: Block): boolean {
  const gridSize = grid.length;
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      if (canPlaceBlock(grid, block.shape, r, c)) {
        return true;
      }
    }
  }
  return false;
}

// Check game over: returns true if activeBlocks are present and ALL activeBlocks have NO valid placements
export function isGameOver(grid: GridType, activeBlocks: (Block | null)[]): boolean {
  // Filter for non-null blocks in hand
  const remainingBlocks = activeBlocks.filter((b): b is Block => b !== null);
  
  if (remainingBlocks.length === 0) return false;

  // According to strict rule: "if even one piece has no valid placement, game ends"
  // Let's check if there is *any* remaining block in hand that has *no* valid placement anywhere.
  // If so, the player cannot play that block, which would block progress, thus game over!
  for (const block of remainingBlocks) {
    if (!hasValidPlacement(grid, block)) {
      return true;
    }
  }

  return false;
}
