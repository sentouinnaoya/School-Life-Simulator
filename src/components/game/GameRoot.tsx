'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { GameEventBridge } from '@/game/bridge/GameEventBridge';
import { PhaserGame } from '@/components/game/PhaserGame';
import { DialogueBox } from '@/components/dialogue/DialogueBox';
import { GameController } from '@/services/game/GameController';
import { useAppDispatch, useAppSelector, useAppStore } from '@/store/hooks';
import { setSettings } from '@/store/settingsSlice';
import { loadSettings } from '@/services/settings/SettingsService';
import { LOCATION_LABELS } from '@/constants/game';
import { formatTime, getPeriodLabel } from '@/game/systems/TimeSystem';

export function GameRoot() {
  const store = useAppStore();
  const dispatch = useAppDispatch();
  const [bridge] = useState(() => new GameEventBridge());
  const [controller] = useState(() => new GameController(store, bridge));

  const player = useAppSelector((s) => s.game.save.player);
  const gameTime = useAppSelector((s) => s.game.save.gameTime);
  const prompt = useAppSelector((s) => s.ui.prompt);
  const dialogue = useAppSelector((s) => s.ui.dialogue);
  const activeModal = useAppSelector((s) => s.ui.activeModal);
  const inspectMessage = useAppSelector((s) => s.ui.inspectMessage);
  const toasts = useAppSelector((s) => s.ui.toasts);

  useEffect(() => {
    dispatch(setSettings(loadSettings()));
    controller.attach();
    return () => {
      controller.detach();
      bridge.clear();
    };
  }, [bridge, controller, dispatch]);

  const timeStr = formatTime(gameTime);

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
            <span className="text-gold" aria-hidden="true">
              {gameTime.hour >= 18 ? '☾' : '☀'}
            </span>
            <span className="font-bold tracking-wide">
              DAY {gameTime.day} &nbsp; {timeStr}
            </span>
            <span className="rounded bg-navy-dark px-2 py-0.5 text-xs font-medium text-sakura">
              {getPeriodLabel(gameTime.period)}
            </span>
          </div>
          <div className="w-fit rounded-[10px] bg-navy/90 px-3 py-1 text-xs font-medium text-cream">
            {LOCATION_LABELS[player.currentLocation]} · {player.name} · ¥{player.money}
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <div className="rounded-[10px] border-2 border-gold bg-navy px-4 py-2 text-cream">
            <div className="flex items-center justify-between text-xs font-bold tracking-wide">
              <span>⚡ ENERGY: {player.energy}</span>
              <span className="text-sakura">♥ {player.happiness}</span>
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
            onClick={() =>
              activeModal === 'pause' ? controller.closeModal() : controller.openModal('pause')
            }
            className="cursor-pointer rounded-[10px] bg-navy px-3 py-2 text-sm font-bold text-cream hover:bg-navy-dark"
          >
            Menu
          </button>
        </div>
      </div>

      {/* Toasts */}
      {toasts.length > 0 && (
        <div className="pointer-events-none absolute top-28 right-4 z-30 flex flex-col gap-2">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`rounded-[10px] border px-3.5 py-2 text-xs font-bold shadow-md ${
                t.tone === 'positive'
                  ? 'border-leaf bg-navy text-cream'
                  : t.tone === 'warning'
                    ? 'border-gold bg-navy text-gold'
                    : 'border-sakura bg-navy text-cream'
              }`}
            >
              {t.text}
            </div>
          ))}
        </div>
      )}

      {/* Interaction prompt pill */}
      {prompt && !activeModal && !inspectMessage && !dialogue && (
        <div className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex justify-center">
          <div className="flex items-center gap-2 rounded-full bg-navy/90 px-5 py-2.5 text-sm font-bold text-cream shadow-md">
            <span>Press</span>
            <kbd className="rounded bg-cream px-1.5 py-0.5 text-xs font-bold text-navy">E</kbd>
            <span>to {prompt.label}</span>
          </div>
        </div>
      )}

      {/* Visual-novel Anime Dialogue Overlay */}
      <DialogueBox
        onSelectChoice={(idx) => controller.chooseDialogueOption(idx)}
        onAdvance={() => controller.advanceDialogue()}
        onGiveGift={(npcId) => controller.giveGiftToNpc(npcId)}
      />

      {/* Inspect box */}
      {inspectMessage && !dialogue && (
        <div
          className="absolute inset-x-0 bottom-6 z-20 flex justify-center px-4"
          onClick={() => controller.closeModal()}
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
                onClick={() => controller.closeModal()}
                className="cursor-pointer rounded-[10px] bg-navy py-2.5 font-bold text-cream hover:bg-navy-dark"
              >
                Resume
              </button>
              <Link
                href="/"
                onClick={() => controller.closeModal()}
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
