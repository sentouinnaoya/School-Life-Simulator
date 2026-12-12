'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { GameEventBridge } from '@/game/bridge/GameEventBridge';
import { PhaserGame } from '@/components/game/PhaserGame';
import { GameHud } from '@/components/hud/GameHud';
import { DialogueBox } from '@/components/dialogue/DialogueBox';
import { ActivityMenu } from '@/components/activity/ActivityMenu';
import { EveningScreen } from '@/components/evening/EveningScreen';
import { EndingScreen } from '@/components/ending/EndingScreen';
import { GameController } from '@/services/game/GameController';
import { useAppDispatch, useAppSelector, useAppStore } from '@/store/hooks';
import { setSettings } from '@/store/settingsSlice';
import { loadSettings } from '@/services/settings/SettingsService';

export function GameRoot() {
  const store = useAppStore();
  const dispatch = useAppDispatch();
  const [bridge] = useState(() => new GameEventBridge());
  const [controller] = useState(() => new GameController(store, bridge));

  const player = useAppSelector((s) => s.game.save.player);
  const dialogue = useAppSelector((s) => s.ui.dialogue);
  const activeModal = useAppSelector((s) => s.ui.activeModal);
  const activeEnding = useAppSelector((s) => s.ui.activeEnding);
  const inspectMessage = useAppSelector((s) => s.ui.inspectMessage);

  useEffect(() => {
    dispatch(setSettings(loadSettings()));
    controller.attach();
    return () => {
      controller.detach();
      bridge.clear();
    };
  }, [bridge, controller, dispatch]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-navy select-none">
      <PhaserGame
        bridge={bridge}
        initialLocation={player.currentLocation}
        initialAppearance={player.appearance}
      />

      <GameHud
        onOpenModal={(modal) => controller.openModal(modal)}
        onGoEvening={() => controller.enterEveningIfAllowed()}
      />

      <DialogueBox
        onSelectChoice={(idx) => controller.chooseDialogueOption(idx)}
        onAdvance={() => controller.advanceDialogue()}
        onGiveGift={(npcId) => controller.giveGiftToNpc(npcId)}
      />

      {activeModal === 'activity' && (
        <ActivityMenu
          onPerform={(id) => controller.runActivity(id)}
          onClose={() => controller.closeModal()}
        />
      )}

      {activeModal === 'evening' && (
        <EveningScreen
          onPerformEveningActivity={(id) => controller.runEveningActivity(id)}
          onMessageFriend={(npcId) => controller.messageFriendInEvening(npcId)}
          onSleep={() => controller.sleepToNextDay()}
        />
      )}

      {activeModal === 'ending' && activeEnding && (
        <EndingScreen
          endingId={activeEnding}
          onPlayAgain={() => controller.restartNewWeek()}
        />
      )}

      {inspectMessage && !dialogue && !activeModal && (
        <div
          className="fixed inset-x-0 bottom-6 z-20 flex justify-center px-4"
          onClick={() => controller.closeModal()}
        >
          <div className="w-full max-w-2xl cursor-pointer rounded-2xl border-2 border-sakura bg-navy p-5 text-cream shadow-xl">
            <p className="text-base leading-relaxed">{inspectMessage}</p>
            <div className="mt-2 text-right text-xs font-bold text-sakura">Click to close ▼</div>
          </div>
        </div>
      )}

      {activeModal === 'pause' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-navy/60 p-4">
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
