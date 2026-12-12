'use client';

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { updateSettings } from '@/store/settingsSlice';
import { saveSettings } from '@/services/settings/SettingsService';
import type { GameSettings, TextSpeed } from '@/types/game';

interface SettingsModalProps {
  onClose: () => void;
  onSettingsUpdated?: (next: GameSettings) => void;
}

export function SettingsModal({ onClose, onSettingsUpdated }: SettingsModalProps) {
  const dispatch = useAppDispatch();
  const settings = useAppSelector((s) => s.settings);

  const handlePatch = (patch: Partial<GameSettings>) => {
    const next = { ...settings, ...patch };
    dispatch(updateSettings(patch));
    saveSettings(next);
    onSettingsUpdated?.(next);
  };

  const toggleFullscreen = () => {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-navy/65 p-4">
      <div
        data-testid="settings-modal"
        className="w-full max-w-md rounded-2xl border-2 border-sakura bg-blush p-6 text-navy shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">Settings</h2>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg px-2 py-1 text-sm font-bold text-navy/70 hover:bg-sakura/20"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4 text-sm">
          <label className="block">
            <div className="mb-1 flex justify-between font-bold">
              <span>Master Volume</span>
              <span>{Math.round(settings.masterVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.masterVolume}
              onChange={(e) => handlePatch({ masterVolume: Number(e.target.value) })}
              className="w-full accent-navy"
            />
          </label>

          <label className="block">
            <div className="mb-1 flex justify-between font-bold">
              <span>Music Volume</span>
              <span>{Math.round(settings.musicVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.musicVolume}
              onChange={(e) => handlePatch({ musicVolume: Number(e.target.value) })}
              className="w-full accent-navy"
            />
          </label>

          <label className="block">
            <div className="mb-1 flex justify-between font-bold">
              <span>Sound Effects Volume</span>
              <span>{Math.round(settings.sfxVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.sfxVolume}
              onChange={(e) => handlePatch({ sfxVolume: Number(e.target.value) })}
              className="w-full accent-navy"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between font-bold">
            <span>Mute All Audio</span>
            <input
              type="checkbox"
              checked={settings.muted}
              onChange={(e) => handlePatch({ muted: e.target.checked })}
              className="h-4 w-4 accent-navy"
            />
          </label>

          <div>
            <span className="mb-1 block font-bold">Text Speed</span>
            <div className="grid grid-cols-3 gap-2">
              {(['slow', 'normal', 'fast'] as TextSpeed[]).map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => handlePatch({ textSpeed: spd })}
                  className={`cursor-pointer rounded-[10px] border-2 py-1.5 text-xs font-bold capitalize ${
                    settings.textSpeed === spd
                      ? 'border-navy bg-navy text-cream'
                      : 'border-sakura bg-white text-navy'
                  }`}
                >
                  {spd}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-sakura/40 pt-3">
            <span className="font-bold">Display</span>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="cursor-pointer rounded-[10px] border-2 border-sakura bg-white px-3 py-1 text-xs font-bold text-navy hover:bg-sakura/20"
            >
              Toggle Fullscreen
            </button>
          </div>

          <div className="rounded-[10px] bg-white p-3 text-xs text-navy/80">
            <div className="mb-1 font-bold text-navy">Controls</div>
            <div>Move: WASD / Arrows · Interact: E · Inventory: I · Pause: ESC</div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full cursor-pointer rounded-[10px] bg-navy py-2.5 font-bold text-cream"
        >
          Done
        </button>
      </div>
    </div>
  );
}
