'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { GameEventBridge } from '@/game/bridge/GameEventBridge';
import { PhaserGame } from '@/components/game/PhaserGame';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setActiveModal, setWorldReady } from '@/store/uiSlice';
import { setSettings } from '@/store/settingsSlice';
import { loadSettings } from '@/services/settings/SettingsService';
import { LOCATION_LABELS } from '@/constants/game';

export function GameRoot() {
  const dispatch = useAppDispatch();
  const [bridge] = useState(() => new GameEventBridge());

  const player = useAppSelector((s) => s.game.save.player);
  const gameTime = useAppSelector((s) => s.game.save.gameTime);
  const activeModal = useAppSelector((s) => s.ui.activeModal);

  useEffect(() => {
    dispatch(setSettings(loadSettings()));
    const unsubReady = bridge.on('world:ready', () => {
      dispatch(setWorldReady(true));
    });
    const unsubPause = bridge.on('ui:pause', () => {
      dispatch(setActiveModal('pause'));
    });

    return () => {
      unsubReady();
      unsubPause();
      bridge.clear();
    };
  }, [bridge, dispatch]);

  const timeStr = `${String(gameTime.hour).padStart(2, '0')}:${String(gameTime.minute).padStart(2, '0')}`;

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-navy select-none">
      <PhaserGame
        bridge={bridge}
        initialLocation={player.currentLocation}
        initialAppearance={player.appearance}
      />

      {/* Minimal Phase 1 HUD overlay */}
      <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex items-start justify-between">
        <div className="flex flex-col gap-1.5">
          <div className="rounded-[10px] bg-navy px-4 py-2 text-cream shadow-sm">
            <span className="font-bold tracking-wide">
              DAY {gameTime.day} &nbsp; {timeStr}
            </span>
          </div>
          <div className="rounded-[10px] bg-navy/90 px-3 py-1 text-xs font-medium text-cream">
            {LOCATION_LABELS[player.currentLocation]} · {player.name}
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <div className="rounded-[10px] border-2 border-gold bg-navy px-4 py-2 text-cream">
            <div className="text-xs font-bold tracking-wide">ENERGY: {player.energy}</div>
            <div className="mt-1 h-2 w-36 overflow-hidden rounded-full bg-navy-dark">
              <div
                className="h-full rounded-full bg-leaf"
                style={{ width: `${player.energy}%` }}
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => dispatch(setActiveModal(activeModal === 'pause' ? null : 'pause'))}
            className="cursor-pointer rounded-[10px] bg-navy px-3 py-2 text-sm font-bold text-cream hover:bg-navy/90"
          >
            Menu
          </button>
        </div>
      </div>

      {activeModal === 'pause' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-navy/60">
          <div className="w-80 rounded-2xl border-2 border-sakura bg-blush p-6 text-navy shadow-xl">
            <h2 className="mb-4 text-center text-xl font-bold">Paused</h2>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => dispatch(setActiveModal(null))}
                className="cursor-pointer rounded-[10px] bg-navy py-2.5 font-bold text-cream hover:opacity-95"
              >
                Resume
              </button>
              <Link
                href="/"
                onClick={() => dispatch(setActiveModal(null))}
                className="rounded-[10px] border-2 border-sakura bg-white py-2.5 text-center font-bold text-navy hover:bg-blush"
              >
                Main Menu
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
