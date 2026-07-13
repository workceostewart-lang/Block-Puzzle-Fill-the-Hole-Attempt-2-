import React from 'react';
import { GameSettings } from '../types';
import { X, Volume2, VolumeX, Eye, HelpCircle } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: GameSettings;
  onUpdateSettings: (settings: GameSettings) => void;
  gravityEnabled: boolean;
  onToggleGravity: (enabled: boolean) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  gravityEnabled,
  onToggleGravity,
}) => {
  if (!isOpen) return null;

  const themes: { id: GameSettings['theme']; name: string; desc: string; colors: string }[] = [
    { id: 'cosmic', name: '🌌 Cosmic Dark', desc: 'Deep indigo space backdrop with glowing cosmic shapes.', colors: 'from-slate-900 to-indigo-950 text-white' },
    { id: 'classic', name: '☀️ Classic Light', desc: 'Soft off-whites and high contrast, perfect for outdoor play.', colors: 'from-slate-50 to-slate-100 text-slate-800 border-slate-200' },
    { id: 'neon', name: '⚡ Neon Cyber', desc: 'High saturation dark cyber themes with high contrast colors.', colors: 'from-zinc-950 to-zinc-900 text-teal-400 border-zinc-800' },
    { id: 'pastel', name: '🌸 Pastel Dream', desc: 'Soft, calming playful colors for a relaxing session.', colors: 'from-pink-50/50 to-purple-50/50 text-purple-950' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div
        id="settings-modal"
        className={`w-full max-w-md p-6 rounded-2xl shadow-2xl border transition-all transform scale-100 bg-gradient-to-br ${
          settings.theme === 'classic'
            ? 'from-white to-slate-50 border-slate-200 text-slate-900'
            : settings.theme === 'neon'
            ? 'from-zinc-900 to-zinc-950 border-zinc-800 text-white'
            : settings.theme === 'pastel'
            ? 'from-purple-50 to-pink-50 border-purple-100 text-purple-950'
            : 'from-slate-900 to-slate-950 border-slate-800 text-white'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold tracking-tight">Game Settings</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Settings list */}
        <div className="space-y-6">
          {/* Sound settings */}
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-semibold text-sm">Sound Effects</span>
              <span className="text-xs opacity-70">Synthesized audio cues</span>
            </div>
            <button
              onClick={() => onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })}
              className={`p-2.5 rounded-lg border transition-all cursor-pointer flex items-center justify-center ${
                settings.soundEnabled
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-500'
                  : 'bg-rose-500/20 border-rose-500/50 text-rose-500'
              }`}
            >
              {settings.soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>
          </div>

          {/* Colorblind assistance */}
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-semibold text-sm">Colorblind Mode</span>
              <span className="text-xs opacity-70">Overlays symbols on matching blocks</span>
            </div>
            <button
              onClick={() => onUpdateSettings({ ...settings, colorblindMode: !settings.colorblindMode })}
              className={`p-2.5 rounded-lg border transition-all cursor-pointer flex items-center justify-center ${
                settings.colorblindMode
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-500'
                  : 'bg-slate-500/20 border-slate-500/50 opacity-60'
              }`}
            >
              <Eye className="w-5 h-5" />
            </button>
          </div>

          {/* Gravity toggle */}
          <div className="flex items-center justify-between">
            <div className="flex flex-col pr-4">
              <span className="font-semibold text-sm flex items-center gap-1.5">
                Gravity Settle 
                <span className="bg-indigo-500/20 text-indigo-500 text-[10px] px-1.5 py-0.5 rounded-full font-bold">NEW</span>
              </span>
              <span className="text-xs opacity-70">Clears Row-Gravity, shifting blocks down and enabling cascade combos!</span>
            </div>
            <button
              onClick={() => onToggleGravity(!gravityEnabled)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                gravityEnabled ? 'bg-indigo-600' : 'bg-slate-700/60'
              }`}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                  gravityEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Themes list */}
          <div className="flex flex-col gap-2">
            <span className="font-semibold text-sm">Visual Themes</span>
            <div className="grid grid-cols-2 gap-2 mt-1">
              {themes.map(t => (
                <button
                  key={t.id}
                  onClick={() => onUpdateSettings({ ...settings, theme: t.id })}
                  className={`p-3 rounded-xl border text-left flex flex-col gap-1 transition-all cursor-pointer ${
                    settings.theme === t.id
                      ? 'border-indigo-500 bg-indigo-500/10 ring-2 ring-indigo-500/40'
                      : 'border-slate-800/40 hover:bg-white/5 bg-black/10'
                  }`}
                >
                  <span className="text-xs font-bold">{t.name}</span>
                  <span className="text-[10px] leading-tight opacity-70">{t.desc}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 pt-4 border-t border-slate-800/20 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg cursor-pointer transition-colors"
          >
            Apply Changes
          </button>
        </div>
      </div>
    </div>
  );
};
