import React from 'react';
import { Block } from '../types';

interface BlockPieceProps {
  block: Block;
  cellSize: number; // Size of each cell in pixels
  isDragging?: boolean;
  colorblindMode?: boolean;
  onRotate?: () => void;
  showRotateIndicator?: boolean;
}

export const BlockPiece: React.FC<BlockPieceProps> = ({
  block,
  cellSize,
  isDragging = false,
  colorblindMode = false,
  onRotate,
  showRotateIndicator = false,
}) => {
  const shape = block.shape;
  const rows = shape.length;
  const cols = shape[0].length;

  // Pattern symbols for colorblind mode
  const colorPatternSymbol = (color: string) => {
    switch (color) {
      case 'Amber': return '★';
      case 'Emerald': return '◆';
      case 'Teal': return '▲';
      case 'Cyan': return '●';
      case 'Sky': return '■';
      case 'Indigo': return '⬢';
      case 'Violet': return '✦';
      case 'Fuchsia': return '♥';
      case 'Pink': return '✖';
      case 'Rose': return '▼';
      case 'Orange': return '✱';
      case 'Lime': return '⬔';
      case 'Red': return '⬟';
      default: return '';
    }
  };

  return (
    <div
      id={`block-${block.id}`}
      className={`relative select-none touch-none transition-transform duration-150 ${
        isDragging ? 'cursor-grabbing scale-105 opacity-90' : 'cursor-grab hover:scale-102 active:scale-98'
      }`}
      style={{
        width: `${cols * cellSize}px`,
        height: `${rows * cellSize}px`,
      }}
      onDoubleClick={(e) => {
        e.preventDefault();
        if (onRotate) onRotate();
      }}
    >
      {/* 2D Grid Layout for Block Tiles */}
      <div
        className="grid h-full w-full gap-[1.5px]"
        style={{
          gridTemplateRows: `repeat(${rows}, 1fr)`,
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
        }}
      >
        {shape.map((row, rIdx) =>
          row.map((cell, cIdx) => {
            if (cell === 0) {
              return <div key={`${rIdx}-${cIdx}`} className="bg-transparent" />;
            }

            return (
              <div
                key={`${rIdx}-${cIdx}`}
                className={`relative flex items-center justify-center rounded-sm border-[1px] md:rounded-md transition-all ${block.colorClass} shadow-md`}
                style={{
                  boxShadow: `inset 0 1px 0 rgba(255,255,255,0.4), inset 0 -1px 0 rgba(0,0,0,0.1)`,
                }}
              >
                {/* 3D Bevel Highlight */}
                <div className="absolute inset-0.5 rounded-[2px] bg-white/10" />

                {/* Colorblind symbol overlay */}
                {colorblindMode && (
                  <span className="text-[10px] md:text-xs font-bold opacity-80 pointer-events-none">
                    {colorPatternSymbol(block.colorName)}
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Optional rotate hint overlay on hover */}
      {showRotateIndicator && !isDragging && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-lg opacity-0 hover:opacity-100 transition-opacity pointer-events-none">
          <span className="bg-white/90 text-slate-800 text-[10px] px-1.5 py-0.5 rounded shadow-sm font-medium">
            Double tap to rotate
          </span>
        </div>
      )}
    </div>
  );
};
