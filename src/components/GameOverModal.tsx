import React from 'react';
import { GameStats, GameSettings } from '../types';
import { Trophy, RotateCcw, BarChart2, Clock, Grid, Hash, HelpCircle } from 'lucide-react';

interface GameOverModalProps {
  isOpen: boolean;
  stats: GameStats;
  theme: GameSettings['theme'];
  onRestart: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isOpen,
  stats,
  theme,
  onRestart,
}) => {
  if (!isOpen) return null;

  const isNewHighScore = stats.score >= stats.highScore && stats.score > 0;

  // Format survival time to mm:ss
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div
        id="game-over-modal"
        className={`w-full max-w-md p-8 rounded-3xl shadow-2xl border text-center transition-all transform scale-100 bg-gradient-to-br ${
          theme === 'classic'
            ? 'from-white to-slate-100 border-slate-300 text-slate-800'
            : theme === 'neon'
            ? 'from-zinc-950 to-zinc-900 border-teal-500/30 text-white'
            : theme === 'pastel'
            ? 'from-purple-50 to-pink-50 border-purple-200 text-purple-950'
            : 'from-slate-900 to-indigo-950 border-slate-800 text-white'
        }`}
      >
        {/* Trophy icon */}
        <div className="flex justify-center mb-4">
          <div className={`p-4 rounded-2xl ${
            isNewHighScore
              ? 'bg-amber-500/20 text-amber-500 animate-bounce'
              : 'bg-indigo-500/10 text-indigo-400'
          }`}>
            <Trophy className="w-10 h-10" />
          </div>
        </div>

        {/* Title */}
        {isNewHighScore ? (
          <div className="space-y-1 mb-2">
            <span className="text-xs uppercase tracking-widest font-bold text-amber-500">New Personal Best!</span>
            <h2 className="text-3xl font-extrabold tracking-tight">Spectacular!</h2>
          </div>
        ) : (
          <h2 className="text-3xl font-extrabold tracking-tight mb-2">Game Over</h2>
        )}

        <p className="text-sm opacity-70 mb-6">No more valid placements remain on the board.</p>

        {/* Score Display */}
        <div className="bg-black/10 dark:bg-white/5 rounded-2xl p-6 mb-6">
          <span className="text-xs uppercase tracking-widest opacity-60 font-medium">Final Score</span>
          <div className="text-5xl font-black mt-1 text-indigo-500 dark:text-indigo-400">
            {stats.score}
          </div>
          <div className="flex items-center justify-center gap-1.5 mt-2 text-xs opacity-75">
            <Trophy className="w-4 h-4 text-amber-500" />
            <span>High Score: {stats.highScore}</span>
          </div>
        </div>

        {/* Detailed Stats Grid */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          <div className="p-3 bg-black/5 dark:bg-white/5 rounded-xl flex items-center gap-3 text-left">
            <Grid className="w-5 h-5 text-indigo-500 shrink-0" />
            <div>
              <div className="text-[10px] uppercase opacity-50 font-medium">Placed</div>
              <div className="font-bold text-sm">{stats.blocksPlaced} Blocks</div>
            </div>
          </div>

          <div className="p-3 bg-black/5 dark:bg-white/5 rounded-xl flex items-center gap-3 text-left">
            <BarChart2 className="w-5 h-5 text-emerald-500 shrink-0" />
            <div>
              <div className="text-[10px] uppercase opacity-50 font-medium">Cleared</div>
              <div className="font-bold text-sm">{stats.linesCleared} Lines</div>
            </div>
          </div>

          <div className="p-3 bg-black/5 dark:bg-white/5 rounded-xl flex items-center gap-3 text-left">
            <Hash className="w-5 h-5 text-amber-500 shrink-0" />
            <div>
              <div className="text-[10px] uppercase opacity-50 font-medium">Max Combo</div>
              <div className="font-bold text-sm">{stats.maxCombo}x Multi</div>
            </div>
          </div>

          <div className="p-3 bg-black/5 dark:bg-white/5 rounded-xl flex items-center gap-3 text-left">
            <Clock className="w-5 h-5 text-sky-500 shrink-0" />
            <div>
              <div className="text-[10px] uppercase opacity-50 font-medium">Survival</div>
              <div className="font-bold text-sm">{formatTime(stats.survivalTime)}</div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={onRestart}
          className="w-full py-4 px-6 rounded-2xl font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl hover:shadow-indigo-500/20 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <RotateCcw className="w-5 h-5" />
          <span>Play Again</span>
        </button>
      </div>
    </div>
  );
};
