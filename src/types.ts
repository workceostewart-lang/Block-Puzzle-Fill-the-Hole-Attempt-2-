export interface Block {
  id: string;
  shape: number[][]; // 2D array (e.g., [[1,1], [1,1]] for square)
  colorClass: string; // E.g., 'bg-indigo-500' or hex color
  colorName: string; // E.g., 'Indigo'
  shadowClass: string; // Shadow utility for glow/depth
  width: number; // calculated shape dimensions
  height: number;
}

export type GridType = (string | null)[][];

export interface GameStats {
  score: number;
  highScore: number;
  blocksPlaced: number;
  linesCleared: number;
  maxCombo: number;
  survivalTime: number; // in seconds
}

export interface GameSettings {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  colorblindMode: boolean;
  theme: 'cosmic' | 'classic' | 'pastel' | 'neon';
  gridSize: number; // default 8
}

export interface DraggedBlockInfo {
  block: Block;
  index: number; // index in the hand queue (0, 1, or 2)
  offsetX: number; // relative cursor grab offset in pixels or percentage
  offsetY: number;
}
