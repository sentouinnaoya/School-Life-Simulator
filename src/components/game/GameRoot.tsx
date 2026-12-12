'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { GameEventBridge } from '@/game/bridge/GameEventBridge';
import { PhaserGame } from '@/components/game/PhaserGame';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setPlayerLocation, setPlayerPosition } from '@/store/gameSlice';
import {
  setActiveModal,
  setInspectMessage,
  setPrompt,
  setWorldReady,
} from '@/store/uiSlice';
import { setSettings } from '@/store/settingsSlice';
import { loadSettings } from '@/services/settings/SettingsService';
import { LOCATION_LABELS } from '@/constants/game';

export function GameRoot() {
  const dispatch = useAppDispatch();
  const [bridge] = useState(() => new GameEventBridge());

  const player = useAppSelector((s) => s.game.save.player);
  const gameTime = useAppSelector((s) => s.game.save.gameTime);
  const prompt = useAppSelector((s) => s.ui.prompt);
  const activeModal = useAppSelector((s) => s.ui.activeModal);
  const inspectMessage = useAppSelector((s) => s.ui.inspectMessage);

  useEffect(() => {
    dispatch(setSettings(loadSettings()));
    const unsubs = [
      bridge.on('world:ready', () => dispatch(setWorldReady(true))),
      bridge.on('location:entered', ({ locationId }) => {
        dispatch(setPlayerLocation({ location: locationId }));
      }),
      bridge.on('player:moved', ({ position }) => {
        dispatch(setPlayerPosition(position));
      }),
      bridge.on('interaction:available', (nextPrompt) => {
        dispatch(setPrompt(nextPrompt));
      }),
      bridge.on('interaction:trigger', (triggered) => {
        if (triggered.inspectText) {
          bridge.emit('world:freeze');
          dispatch(setInspectMessage(triggered.inspectText));
        }
      }),
      bridge.on('ui:pause', () => {
        dispatch(setActiveModal('pause'));
        bridge.emit('world:freeze');
      }),
    ];

    return () => {
      unsubs.forEach((u) => u());
      bridge.clear();
    };
  }, [bridge, dispatch]);

  const closePause = () => {
    dispatch(setActiveModal(null));
    bridge.emit('world:unfreeze');
  };

  const closeInspect = () => {
    dispatch(setInspectMessage(null));
    bridge.emit('world:unfreeze');
  };

  const timeStr = `${String(gameTime.hour).padStart(2, '0')}:${String(gameTime.minute).padStart(2, '0')}`;

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-navy select-none">
      <PhaserGame
        bridge={bridge}
        initialLocation={player.currentLocation}
        initialAppearance={player.appearance}
      />

      {/* HUD */}
      <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex items-start justify-between">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2 rounded-[10px] bg-navy px-4 py-2 text-cream shadow-sm">
            <span className="text-gold" aria-hidden="true">☀</span>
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
            <div className="flex items-center justify-between text-xs font-bold tracking-wide">
              <span>⚡ ENERGY: {player.energy}</span>
            </div>
            <div className="mt-1 h-2 w-40 overflow-hidden rounded-full bg-navy-dark">
              <div
                className="h-full rounded-full bg-leaf transition-all"
                style={{ width: `${player.energy}%` }}
              />
            </div>
            <div className="mt-1.5 h-2 w-40 overflow-hidden rounded-full bg-navy-dark">
              <div
                className="h-full rounded-full bg-sakura transition-all"
                style={{ width: `${player.happiness}%` }}
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (activeModal === 'pause') closePause();
              else {
                dispatch(setActiveModal('pause'));
                bridge.emit('world:freeze');
              }
            }}
            className="cursor-pointer rounded-[10px] bg-navy px-3 py-2 text-sm font-bold text-cream hover:bg-navy-dark"
          >
            Menu
          </button>
        </div>
      </div>

      {/* Interaction prompt pill */}
      {prompt && !activeModal && !inspectMessage && (
        <div className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex justify-center">
          <div className="flex items-center gap-2 rounded-full bg-navy/90 px-5 py-2.5 text-sm font-bold text-cream shadow-md">
            <span>Press</span>
            <kbd className="rounded bg-cream px-1.5 py-0.5 text-xs font-bold text-navy">E</kbd>
            <span>to {prompt.label}</span>
          </div>
        </div>
      )}

      {/* Inspect box */}
      {inspectMessage && (
        <div
          className="absolute inset-x-0 bottom-6 z-20 flex justify-center px-4"
          onClick={closeInspect}
        >
          <div className="w-full max-w-2xl cursor-pointer rounded-2xl border-2 border-sakura bg-navy p-5 text-cream shadow-xl">
            <p className="text-base leading-relaxed">{inspectMessage}</p>
            <div className="mt-2 text-right text-xs font-bold text-sakura">Click to close ▼</div>
          </div>
        </div>
      )}

      {/* Pause modal */}
      {activeModal === 'pause' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-navy/60">
          <div className="w-80 rounded-2xl border-2 border-sakura bg-blush p-6 text-navy shadow-xl">
            <h2 className="mb-4 text-center text-xl font-bold">Paused</h2>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={closePause}
                className="cursor-pointer rounded-[10px] bg-navy py-2.5 font-bold text-cream hover:bg-navy-dark"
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
