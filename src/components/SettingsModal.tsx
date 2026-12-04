import React from 'react';
import { Music, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { AudioPreferences, MapId, RacingMap } from '../types/game';
import { soundEngine } from '../utils/sound';
import { PWAInstallButton } from './PWAComponents';

interface SettingsModalProps {
  audioPrefs: AudioPreferences;
  activeThemeId: MapId | string;
  maps: RacingMap[];
  onChangeMusicEnabled: (enabled: boolean) => void;
  onChangeSfxEnabled: (enabled: boolean) => void;
  onChangeMusicVolume: (volume: number) => void;
  onPreviewTheme: (mapId: MapId) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  audioPrefs,
  activeThemeId,
  maps,
  onChangeMusicEnabled,
  onChangeSfxEnabled,
  onChangeMusicVolume,
  onPreviewTheme,
  onClose,
}) => {
  const activeMaps = maps.filter((m) => m.is_active);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-xl rounded-3xl bg-slate-900 border-4 border-yellow-300 shadow-2xl text-white p-5 sm:p-6 space-y-5 max-h-[90dvh] overflow-y-auto animate-arcade-in">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/15">
          <div>
            <h2 className="text-2xl font-black text-white">Game Settings</h2>
            <p className="text-xs font-semibold text-slate-300">
              Adjust arcade music, sound effects, and theme preview.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playTapConfirm();
              onClose();
            }}
            className="p-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-white/20 text-white cursor-pointer"
            aria-label="Close settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Music & Sound Effects Toggles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              onChangeMusicEnabled(!audioPrefs.musicEnabled);
              soundEngine.playTapConfirm();
            }}
            className={`p-4 rounded-2xl border-2 text-left flex items-center justify-between gap-3 transition cursor-pointer ${
              audioPrefs.musicEnabled
                ? 'bg-blue-600/30 border-sky-400 text-white'
                : 'bg-slate-800/80 border-slate-700 text-slate-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                  audioPrefs.musicEnabled ? 'bg-sky-500 text-white' : 'bg-slate-700 text-slate-400'
                }`}
              >
                <Music className="w-5 h-5" />
              </div>
              <div>
                <div className="font-black text-sm">Background Music</div>
                <div className="text-xs font-bold opacity-80">
                  {audioPrefs.musicEnabled ? 'On' : 'Off'}
                </div>
              </div>
            </div>
            <span
              className={`px-3 py-1 rounded-lg text-xs font-black ${
                audioPrefs.musicEnabled ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-300'
              }`}
            >
              {audioPrefs.musicEnabled ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              const next = !audioPrefs.sfxEnabled;
              onChangeSfxEnabled(next);
              if (next) {
                setTimeout(() => soundEngine.playTapConfirm(), 20);
              }
            }}
            className={`p-4 rounded-2xl border-2 text-left flex items-center justify-between gap-3 transition cursor-pointer ${
              audioPrefs.sfxEnabled
                ? 'bg-emerald-600/25 border-emerald-400 text-white'
                : 'bg-slate-800/80 border-slate-700 text-slate-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                  audioPrefs.sfxEnabled ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-400'
                }`}
              >
                {audioPrefs.sfxEnabled ? (
                  <Volume2 className="w-5 h-5" />
                ) : (
                  <VolumeX className="w-5 h-5" />
                )}
              </div>
              <div>
                <div className="font-black text-sm">Sound Effects</div>
                <div className="text-xs font-bold opacity-80">
                  {audioPrefs.sfxEnabled ? 'Buzzers & Cars On' : 'Muted'}
                </div>
              </div>
            </div>
            <span
              className={`px-3 py-1 rounded-lg text-xs font-black ${
                audioPrefs.sfxEnabled ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-300'
              }`}
            >
              {audioPrefs.sfxEnabled ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>

        {/* Music Volume Slider */}
        <div className="rounded-2xl bg-slate-800/80 border border-white/15 p-4 space-y-2.5">
          <div className="flex items-center justify-between text-sm font-black">
            <span>Music Volume</span>
            <span className="tabular-nums text-yellow-300">
              {Math.round(audioPrefs.musicVolume * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(audioPrefs.musicVolume * 100)}
            onChange={(e) => {
              soundEngine.unlock();
              onChangeMusicVolume(Number(e.target.value) / 100);
            }}
            className="w-full h-3 rounded-lg accent-yellow-400 cursor-pointer"
            aria-label="Music volume"
          />
        </div>

        {/* Seasonal Theme Preview Switcher */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-black">
            <Sparkles className="w-4 h-4 text-yellow-300" />
            <span>Preview Arcade Theme</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {activeMaps.map((m) => {
              const selected = activeThemeId === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playMapThemeCue(m.id);
                    onPreviewTheme(m.id as MapId);
                  }}
                  className={`py-2.5 px-3 rounded-xl border-2 text-xs font-black transition text-left truncate cursor-pointer ${
                    selected
                      ? 'bg-yellow-300 text-slate-950 border-white shadow-md'
                      : 'bg-slate-800 text-white border-slate-700 hover:border-slate-500'
                  }`}
                >
                  {m.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/15">
          <div>
            <PWAInstallButton />
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playTapConfirm();
              onClose();
            }}
            className="px-6 py-3 rounded-2xl bg-gradient-to-b from-yellow-300 to-amber-500 text-slate-950 font-black text-sm border-2 border-white shadow-[0_4px_0_#B45309] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
