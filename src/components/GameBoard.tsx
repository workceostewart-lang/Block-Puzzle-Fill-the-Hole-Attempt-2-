import React, { useEffect, useRef, useState } from 'react';
import { GridType, Block } from '../types';

interface GameBoardProps {
  grid: GridType;
  hoverRow: number | null;
  hoverCol: number | null;
  draggedBlock: Block | null;
  clearingRows: number[];
  clearingCols: number[];
  colorblindMode?: boolean;
  onBoardSizeChange: (cellSize: number, rect: DOMRect) => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  grid,
  hoverRow,
  hoverCol,
  draggedBlock,
  clearingRows,
  clearingCols,
  colorblindMode = false,
  onBoardSizeChange,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [boardWidth, setBoardWidth] = useState(360); // Default fallback

  // Track the size of the container using ResizeObserver to ensure responsive square layout
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateDimensions = () => {
      const rect = container.getBoundingClientRect();
      // Keep it a perfect square based on available width or height
      const size = Math.min(rect.width, 500); // Max board width of 500px for desktop elegance
      setBoardWidth(size);
      
      const cellSize = size / 8;
      onBoardSizeChange(cellSize, rect);
    };

    updateDimensions();

    const observer = new ResizeObserver(() => {
      updateDimensions();
    });

    observer.observe(container);
    window.addEventListener('resize', updateDimensions);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateDimensions);
    };
  }, [onBoardSizeChange]);

  const size = grid.length;
  const cellSize = boardWidth / size;

  // Pattern symbols for colorblind mode corresponding to placed blocks
  const getPatternSymbol = (colorClass: string) => {
    if (colorClass.includes('amber')) return '★';
    if (colorClass.includes('emerald')) return '◆';
    if (colorClass.includes('teal')) return '▲';
    if (colorClass.includes('cyan')) return '●';
    if (colorClass.includes('sky')) return '■';
    if (colorClass.includes('indigo')) return '⬢';
    if (colorClass.includes('violet')) return '✦';
    if (colorClass.includes('fuchsia')) return '♥';
    if (colorClass.includes('pink')) return '✖';
    if (colorClass.includes('rose')) return '▼';
    if (colorClass.includes('orange')) return '✱';
    if (colorClass.includes('lime')) return '⬔';
    if (colorClass.includes('red')) return '⬟';
    return '';
  };

  // Check if a specific cell (r, c) is part of the hover preview
  const isCellHovered = (r: number, c: number): boolean => {
    if (hoverRow === null || hoverCol === null || !draggedBlock) return false;
    const blockShape = draggedBlock.shape;
    const h = blockShape.length;
    const w = blockShape[0].length;

    // Check if within bounds of the hovered block placement
    if (r >= hoverRow && r < hoverRow + h && c >= hoverCol && c < hoverCol + w) {
      return blockShape[r - hoverRow][c - hoverCol] === 1;
    }
    return false;
  };

  // Check if a cell is currently in a row/col being cleared
  const isCellClearing = (r: number, c: number): boolean => {
    return clearingRows.includes(r) || clearingCols.includes(c);
  };

  return (
    <div
      ref={containerRef}
      id="game-board-container"
      className="w-full flex items-center justify-center p-2 rounded-2xl bg-slate-900/60 backdrop-blur-md border border-slate-700/50 shadow-2xl transition-all"
    >
      <div
        id="game-board"
        className="grid select-none relative overflow-hidden rounded-xl border border-slate-800 bg-slate-950/80 p-2"
        style={{
          width: `${boardWidth}px`,
          height: `${boardWidth}px`,
          gridTemplateRows: `repeat(${size}, 1fr)`,
          gridTemplateColumns: `repeat(${size}, 1fr)`,
          gap: '3px',
        }}
      >
        {Array.from({ length: size }).map((_, r) =>
          Array.from({ length: size }).map((_, c) => {
            const cellColor = grid[r][c];
            const hovered = isCellHovered(r, c);
            const clearing = isCellClearing(r, c);

            // Determine cell styling
            let cellClass = 'bg-slate-900/40 border border-slate-800/40 hover:bg-slate-900/60';
            let inlineStyle: React.CSSProperties = {};

            if (clearing) {
              cellClass = `${cellColor || 'bg-slate-800'} animate-ping opacity-50 duration-300`;
            } else if (cellColor) {
              cellClass = `${cellColor} border-[1px] shadow-sm scale-100 transition-transform duration-100 rounded-[3px] md:rounded-sm`;
            } else if (hovered && draggedBlock) {
              // Valid vs invalid hover highlights
              cellClass = `${draggedBlock.colorClass} opacity-40 animate-pulse border-[1px] border-white/40 scale-95 rounded-[3px] md:rounded-sm`;
            }

            return (
              <div
                key={`${r}-${c}`}
                id={`cell-${r}-${c}`}
                className={`relative flex items-center justify-center aspect-square transition-all duration-150 ${cellClass}`}
                style={inlineStyle}
                data-row={r}
                data-col={c}
              >
                {/* 3D bevel on placed items */}
                {cellColor && !clearing && (
                  <div className="absolute inset-0.5 rounded-[2px] bg-white/10" />
                )}

                {/* Subdued dots inside empty cells to maintain geometric visual alignment */}
                {!cellColor && !hovered && (
                  <div className="w-1 h-1 rounded-full bg-slate-800 opacity-60" />
                )}

                {/* Grid Coordinates (extremely small and stylishly invisible except on ultra-zoom/inspection) */}
                <span className="sr-only">Row {r}, Col {c}</span>

                {/* Colorblind symbol overlay */}
                {cellColor && !clearing && colorblindMode && (
                  <span className="text-[10px] md:text-xs font-bold text-black/80 pointer-events-none select-none">
                    {getPatternSymbol(cellColor)}
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
