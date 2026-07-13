import React, { useEffect, useState, useRef } from 'react';
import { Block, GridType, GameStats, GameSettings, DraggedBlockInfo } from './types';
import {
  createEmptyGrid,
  generateBlockSet,
  rotateBlock,
  canPlaceBlock,
  placeBlockOnGrid,
  handleClearsAndCascade,
  isGameOver
} from './utils/gameLogic';
import { sfx } from './utils/audio';
import { GameBoard } from './components/GameBoard';
import { BlockPiece } from './components/BlockPiece';
import { SettingsModal } from './components/SettingsModal';
import { GameOverModal } from './components/GameOverModal';
import {
  Trophy,
  RotateCcw,
  Volume2,
  VolumeX,
  Settings,
  HelpCircle,
  Play,
  RotateCw,
  Clock,
  Sparkles
} from 'lucide-react';

const LOCAL_STORAGE_KEY = 'fill_the_hole_high_score';

export default function App() {
  // --- Game Settings & Theme State ---
  const [settings, setSettings] = useState<GameSettings>({
    soundEnabled: true,
    hapticsEnabled: true,
    colorblindMode: false,
    theme: 'cosmic',
    gridSize: 8,
  });

  // --- Grid and Blocks State ---
  const [grid, setGrid] = useState<GridType>(() => createEmptyGrid());
  const [hand, setHand] = useState<(Block | null)[]>(() => generateBlockSet());
  const [gravityEnabled, setGravityEnabled] = useState(true);

  // --- Stats State ---
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    highScore: 0,
    blocksPlaced: 0,
    linesCleared: 0,
    maxCombo: 1,
    survivalTime: 0,
  });

  // --- Modal Visibility State ---
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isGameOverOpen, setIsGameOverOpen] = useState(false);

  // --- Active Dragging State ---
  const [draggedBlockInfo, setDraggedBlockInfo] = useState<DraggedBlockInfo | null>(null);
  const [pointerPosition, setPointerPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [hoverRow, setHoverRow] = useState<number | null>(null);
  const [hoverCol, setHoverCol] = useState<number | null>(null);

  // --- Line Clear Animation State ---
  const [clearingRows, setClearingRows] = useState<number[]>([]);
  const [clearingCols, setClearingCols] = useState<number[]>([]);

  // --- Responsiveness Layout Measurement ---
  const [boardCellSize, setBoardCellSize] = useState<number>(45);
  const [boardRect, setBoardRect] = useState<DOMRect | null>(null);

  // Load High Score on mount
  useEffect(() => {
    const savedHighScore = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (savedHighScore) {
      setStats(prev => ({ ...prev, highScore: parseInt(savedHighScore, 10) }));
    }
  }, []);

  // Update Audio manager configuration when sound settings change
  useEffect(() => {
    sfx.setSoundEnabled(settings.soundEnabled);
  }, [settings.soundEnabled]);

  // Session timer incrementer (runs only if game is active and not over)
  useEffect(() => {
    if (isGameOverOpen || isSettingsOpen) return;

    const timer = setInterval(() => {
      setStats(prev => ({ ...prev, survivalTime: prev.survivalTime + 1 }));
    }, 1000);

    return () => clearInterval(timer);
  }, [isGameOverOpen, isSettingsOpen]);

  // Handle board size updates from GameBoard's ResizeObserver
  const handleBoardSizeChange = (cellSize: number, rect: DOMRect) => {
    setBoardCellSize(cellSize);
    setBoardRect(rect);
  };

  // --- Drag and Drop orchestrations using Pointer Events ---

  const handlePointerDown = (e: React.PointerEvent, block: Block, index: number) => {
    e.preventDefault();
    if (clearingRows.length > 0 || clearingCols.length > 0) return; // Prevent picking while clearing

    // Initialize drag parameters
    sfx.playSelect();
    setIsDragging(true);
    setPointerPosition({ x: e.clientX, y: e.clientY });

    // Calculate offsets to center block on finger/cursor
    const shapeWidth = block.shape[0].length;
    const shapeHeight = block.shape.length;
    const dragWidth = shapeWidth * boardCellSize;
    const dragHeight = shapeHeight * boardCellSize;

    setDraggedBlockInfo({
      block,
      index,
      offsetX: dragWidth / 2,
      offsetY: dragHeight / 2,
    });
  };

  // Global Pointer Move Listener
  useEffect(() => {
    if (!isDragging || !draggedBlockInfo || !boardRect) return;

    const handlePointerMove = (e: PointerEvent) => {
      setPointerPosition({ x: e.clientX, y: e.clientY });

      // Apply touch device vertical offset to keep block visible above finger
      const isTouch = e.pointerType === 'touch';
      const verticalOffset = isTouch ? 75 : 10;

      const { block } = draggedBlockInfo;
      const shapeWidth = block.shape[0].length;
      const shapeHeight = block.shape.length;

      // Map global coordinates into relative grid indices
      const targetX = e.clientX - boardRect.left - (shapeWidth * boardCellSize) / 2;
      const targetY = e.clientY - boardRect.top - verticalOffset - (shapeHeight * boardCellSize) / 2;

      const col = Math.round(targetX / boardCellSize);
      const row = Math.round(targetY / boardCellSize);

      if (
        row >= 0 &&
        row + shapeHeight <= 8 &&
        col >= 0 &&
        col + shapeWidth <= 8 &&
        canPlaceBlock(grid, block.shape, row, col)
      ) {
        setHoverRow(row);
        setHoverCol(col);
      } else {
        setHoverRow(null);
        setHoverCol(null);
      }
    };

    const handlePointerUp = async (e: PointerEvent) => {
      // Complete dragging sequence
      setIsDragging(false);

      if (hoverRow !== null && hoverCol !== null) {
        const targetRow = hoverRow;
        const targetCol = hoverCol;

        // Reset hover states immediately before processing
        setHoverRow(null);
        setHoverCol(null);

        await processBlockPlacement(targetRow, targetCol);
      } else {
        // Drop failed, play error and snap back
        sfx.playError();
        setDraggedBlockInfo(null);
        setHoverRow(null);
        setHoverCol(null);
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isDragging, draggedBlockInfo, boardRect, boardCellSize, grid, hoverRow, hoverCol]);

  // Core placing, scoring, and cascade clearing mechanism
  const processBlockPlacement = async (row: number, col: number) => {
    if (!draggedBlockInfo) return;
    const { block, index } = draggedBlockInfo;

    // 1. Place block on grid
    const nextGrid = placeBlockOnGrid(grid, block.shape, row, col, block.colorClass);
    sfx.playPlace();

    // Remove block from hand
    const nextHand = [...hand];
    nextHand[index] = null;
    setHand(nextHand);

    // Calculate placing base score (10 points per tile placed)
    const blockTiles = block.shape.flat().filter(cell => cell === 1).length;
    const placementPoints = blockTiles * 10;
    let newScore = stats.score + placementPoints;

    setGrid(nextGrid);
    setDraggedBlockInfo(null);

    // Increment base placement score immediately
    setStats(prev => {
      const updated = {
        ...prev,
        score: newScore,
        blocksPlaced: prev.blocksPlaced + 1,
      };
      // Keep high score synced
      if (updated.score > updated.highScore) {
        updated.highScore = updated.score;
        localStorage.setItem(LOCAL_STORAGE_KEY, updated.highScore.toString());
      }
      return updated;
    });

    // 2. Cascade Loop for clears
    let activeGrid = nextGrid;
    let combo = 0;
    let keepClearing = true;

    while (keepClearing) {
      const { newGrid, clearedRows, clearedCols, linesCleared } = handleClearsAndCascade(
        activeGrid,
        gravityEnabled
      );

      if (linesCleared > 0) {
        combo++;
        totalClearsInMove = totalClearsInMove + linesCleared;

        // Set cells to clear visual state (flashing/ping animation)
        setClearingRows(clearedRows);
        setClearingCols(clearedCols);
        setGrid(activeGrid);

        // Sound pitching increases with combos!
        sfx.playClear(combo);

        // Wait for visual clear animation (300ms)
        await new Promise(resolve => setTimeout(resolve, 300));

        // Complete the clear/gravity transition
        activeGrid = newGrid;
        setGrid(newGrid);
        setClearingRows([]);
        setClearingCols([]);

        // Multiplier scoring: 80 points per line * combo level
        const bonusPoints = linesCleared * 80 * combo;
        newScore += bonusPoints;

        setStats(prev => {
          const updated = {
            ...prev,
            score: newScore,
            linesCleared: prev.linesCleared + linesCleared,
            maxCombo: Math.max(prev.maxCombo, combo),
          };
          if (updated.score > updated.highScore) {
            updated.highScore = updated.score;
            localStorage.setItem(LOCAL_STORAGE_KEY, updated.highScore.toString());
          }
          return updated;
        });

        // Delay slightly before checking for next cascade step (200ms)
        await new Promise(resolve => setTimeout(resolve, 200));
      } else {
        keepClearing = false;
      }
    }

    // Apply absolute final grid
    setGrid(activeGrid);

    // 3. Hand replenishing logic (All 3 blocks must be placed to trigger next set)
    let finalHand = nextHand;
    if (nextHand.every(b => b === null)) {
      finalHand = generateBlockSet();
      setHand(finalHand);
      sfx.playSelect();
    }

    // 4. Game Over Detection
    if (isGameOver(activeGrid, finalHand)) {
      sfx.playGameOver();
      setIsGameOverOpen(true);
    }
  };

  // Helper variable to accumulate multiple clears within a placement action
  let totalClearsInMove = 0;

  // Single-click rotation of a block in hand (extremely convenient!)
  const handleRotateBlockInHand = (index: number) => {
    const block = hand[index];
    if (!block) return;

    const rotated = rotateBlock(block);
    const newHand = [...hand];
    newHand[index] = rotated;
    setHand(newHand);
    sfx.playRotate();

    // Check if the rotated state causes or resolves a Game Over on current board
    if (isGameOver(grid, newHand)) {
      sfx.playGameOver();
      setIsGameOverOpen(true);
    }
  };

  // Complete game restart
  const handleRestartGame = () => {
    const confirmRestart = window.confirm('Are you sure you want to start a new game? Current progress will be lost.');
    if (!confirmRestart) return;

    setGrid(createEmptyGrid());
    setHand(generateBlockSet());
    setStats(prev => ({
      ...prev,
      score: 0,
      blocksPlaced: 0,
      linesCleared: 0,
      survivalTime: 0,
    }));
    setHoverRow(null);
    setHoverCol(null);
    setIsGameOverOpen(false);
    sfx.playSelect();
  };

  const handleRestartAfterGameOver = () => {
    setGrid(createEmptyGrid());
    setHand(generateBlockSet());
    setStats(prev => ({
      ...prev,
      score: 0,
      blocksPlaced: 0,
      linesCleared: 0,
      survivalTime: 0,
    }));
    setHoverRow(null);
    setHoverCol(null);
    setIsGameOverOpen(false);
    sfx.playSelect();
  };

  // Formatting utility for game session timer
  const formatSurvivalTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Render Theme styling wrappers
  const getThemeBackground = () => {
    switch (settings.theme) {
      case 'classic':
        return 'bg-slate-50 text-slate-800 bg-gradient-to-br from-slate-100 via-slate-50 to-slate-100';
      case 'neon':
        return 'bg-zinc-950 text-emerald-400 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-zinc-900 via-black to-black';
      case 'pastel':
        return 'bg-pink-50/20 text-purple-950 bg-gradient-to-tr from-pink-50/30 via-purple-50/20 to-sky-50/30';
      case 'cosmic':
      default:
        return 'bg-slate-950 text-slate-100 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-indigo-950/20 to-slate-950';
    }
  };

  const getThemeHeaderClass = () => {
    switch (settings.theme) {
      case 'classic':
        return 'border-slate-200 bg-white/80 shadow-sm';
      case 'neon':
        return 'border-zinc-900 bg-black/60 text-emerald-400 border-b border-emerald-950/30';
      case 'pastel':
        return 'border-purple-100 bg-white/50 backdrop-blur-sm';
      case 'cosmic':
      default:
        return 'border-slate-900 bg-slate-950/40 backdrop-blur-sm';
    }
  };

  const getThemeStatsPanel = () => {
    switch (settings.theme) {
      case 'classic':
        return 'bg-white border-slate-200 text-slate-800 shadow-sm';
      case 'neon':
        return 'bg-zinc-950/90 border-zinc-900 text-emerald-400 shadow-teal-950/10';
      case 'pastel':
        return 'bg-white/60 border-purple-100 text-purple-900 shadow-sm';
      case 'cosmic':
      default:
        return 'bg-slate-900/40 border-slate-800/80 text-white shadow-xl';
    }
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-all duration-300 ${getThemeBackground()}`}>
      
      {/* HEADER BAR */}
      <header className={`sticky top-0 z-40 w-full border-b backdrop-blur-md px-4 py-3.5 transition-all ${getThemeHeaderClass()}`}>
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-xl bg-indigo-600 text-white shadow-md ${settings.theme === 'neon' ? 'bg-zinc-950 border border-emerald-500 text-emerald-400 shadow-emerald-500/10' : ''}`}>
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight font-display">
                Fill the Hole
              </h1>
              <p className="text-[10px] opacity-70 tracking-wide font-mono uppercase">Block Puzzle</p>
            </div>
          </div>

          {/* Quick Access Control Knobs */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setSettings(prev => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
              title="Mute / Unmute"
              className="p-2 rounded-xl hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              {settings.soundEnabled ? <Volume2 className="w-4.5 h-4.5" /> : <VolumeX className="w-4.5 h-4.5 text-rose-500" />}
            </button>

            <button
              onClick={() => setIsSettingsOpen(true)}
              title="Game settings"
              className="p-2 rounded-xl hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Settings className="w-4.5 h-4.5" />
            </button>

            <button
              onClick={handleRestartGame}
              title="Quick restart"
              className="p-2 rounded-xl hover:bg-black/10 dark:hover:bg-white/10 text-rose-500/80 hover:text-rose-500 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </header>

      {/* MAIN GAME INTERFACE */}
      <main className="flex-1 max-w-xl w-full mx-auto px-4 py-4 md:py-6 flex flex-col items-center justify-between gap-6 overflow-x-hidden">
        
        {/* STATS HEADBOARD */}
        <div className="w-full grid grid-cols-3 gap-3">
          {/* Current Score Panel */}
          <div className={`p-3.5 rounded-2xl border text-center transition-all ${getThemeStatsPanel()}`}>
            <span className="text-[10px] uppercase font-bold opacity-60 tracking-wider">Score</span>
            <div className="text-2xl font-black font-mono tracking-tight mt-0.5 text-indigo-500 dark:text-indigo-400">
              {stats.score}
            </div>
          </div>

          {/* Session Timer Panel */}
          <div className={`p-3.5 rounded-2xl border text-center transition-all ${getThemeStatsPanel()}`}>
            <span className="text-[10px] uppercase font-bold opacity-60 tracking-wider flex items-center justify-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              Time
            </span>
            <div className="text-2xl font-black font-mono tracking-tight mt-0.5">
              {formatSurvivalTime(stats.survivalTime)}
            </div>
          </div>

          {/* High Score Panel */}
          <div className={`p-3.5 rounded-2xl border text-center transition-all ${getThemeStatsPanel()}`}>
            <span className="text-[10px] uppercase font-bold opacity-60 tracking-wider flex items-center justify-center gap-1">
              <Trophy className="w-3.5 h-3.5 text-amber-500" />
              Best
            </span>
            <div className="text-2xl font-black font-mono tracking-tight mt-0.5 text-amber-500">
              {stats.highScore}
            </div>
          </div>
        </div>

        {/* 8x8 BOARD COMPONENT */}
        <div className="w-full flex justify-center">
          <GameBoard
            grid={grid}
            hoverRow={hoverRow}
            hoverCol={hoverCol}
            draggedBlock={draggedBlockInfo?.block || null}
            clearingRows={clearingRows}
            clearingCols={clearingCols}
            colorblindMode={settings.colorblindMode}
            onBoardSizeChange={handleBoardSizeChange}
          />
        </div>

        {/* PIECE INVENTORY / PLACEMENT DOCK */}
        <div className="w-full flex flex-col items-center gap-3">
          <div className="w-full flex items-center justify-between text-xs px-1 opacity-70 font-semibold font-display">
            <span>AVAILABLE PIECES</span>
            {gravityEnabled && (
              <span className="text-[10px] bg-indigo-500/15 text-indigo-500 dark:text-indigo-400 px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">
                Gravity Cascade Active
              </span>
            )}
          </div>

          {/* Hand containers */}
          <div className="w-full grid grid-cols-3 gap-3 min-h-[120px] max-w-sm md:max-w-md">
            {hand.map((block, idx) => {
              if (block === null) {
                return (
                  <div
                    key={`slot-empty-${idx}`}
                    className="flex flex-col items-center justify-center p-4 rounded-2xl border-2 border-dashed border-slate-800/10 dark:border-slate-800/60 bg-black/5 dark:bg-black/10 aspect-square"
                  >
                    <div className="w-4 h-4 rounded-full bg-slate-800/25 dark:bg-slate-800/60" />
                  </div>
                );
              }

              // Compute ideal compact scale inside hand dock
              // Hand slots are usually tight on narrow screens. A cell size of 18-20px is perfect for pocket sizing.
              const compactCellSize = boardCellSize < 40 ? 15 : boardCellSize < 45 ? 18 : 21;

              return (
                <div
                  key={block.id}
                  className="flex flex-col items-center justify-between p-2 rounded-2xl bg-black/10 dark:bg-white/5 border border-slate-800/25 dark:border-slate-800/50 hover:bg-black/15 dark:hover:bg-white/10 transition-all aspect-square"
                >
                  {/* Draggable container wrapper */}
                  <div
                    className="flex-1 flex items-center justify-center cursor-grab active:cursor-grabbing w-full"
                    onPointerDown={(e) => handlePointerDown(e, block, idx)}
                  >
                    <BlockPiece
                      block={block}
                      cellSize={compactCellSize}
                      colorblindMode={settings.colorblindMode}
                      showRotateIndicator={true}
                    />
                  </div>

                  {/* Manual click-to-rotate assistant for desktop compatibility */}
                  <button
                    onClick={() => handleRotateBlockInHand(idx)}
                    title="Rotate piece"
                    className="mt-1 p-1 rounded-lg bg-black/20 dark:bg-white/10 hover:bg-black/30 dark:hover:bg-white/20 text-xs text-center font-bold flex items-center gap-1 opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <RotateCw className="w-3 h-3 text-indigo-400" />
                    <span className="text-[9px] uppercase tracking-wide">Rotate</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* BOTTOM TUTORIAL CAPTION */}
        <footer className="w-full text-center px-4 opacity-55 text-[11px] leading-relaxed">
          <p>Drag shapes onto the grid. Row or column completions clear those blocks.</p>
          <p className="mt-0.5">Click/tap blocks in hand to rotate them manually. Plan ahead to avoid gridlock!</p>
        </footer>
      </main>

      {/* FLOATING GHOST ELEMENT FOR ACTIVE POINTER DRAGS */}
      {isDragging && draggedBlockInfo && (
        <div
          className="fixed pointer-events-none z-50 transform -translate-x-1/2 -translate-y-1/2 select-none shadow-2xl transition-transform duration-75"
          style={{
            left: `${pointerPosition.x}px`,
            top: `${pointerPosition.y - (pointerPosition.y > 100 ? 75 : 10)}px`, // Float block above touch points
          }}
        >
          <div className="scale-105 opacity-95">
            <BlockPiece
              block={draggedBlockInfo.block}
              cellSize={boardCellSize}
              isDragging={true}
              colorblindMode={settings.colorblindMode}
            />
          </div>
        </div>
      )}

      {/* SETTINGS MODAL */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={setSettings}
        gravityEnabled={gravityEnabled}
        onToggleGravity={setGravityEnabled}
      />

      {/* GAME OVER STATISTICS DIALOG */}
      <GameOverModal
        isOpen={isGameOverOpen}
        stats={stats}
        theme={settings.theme}
        onRestart={handleRestartAfterGameOver}
      />
    </div>
  );
}
