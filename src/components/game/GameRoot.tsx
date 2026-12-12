'use client';

import { useEffect, useState } from 'react';
import { GameEventBridge } from '@/game/bridge/GameEventBridge';
import { PhaserGame } from '@/components/game/PhaserGame';
import { GameHud } from '@/components/hud/GameHud';
import { DialogueBox } from '@/components/dialogue/DialogueBox';
import { ActivityMenu } from '@/components/activity/ActivityMenu';
import { EveningScreen } from '@/components/evening/EveningScreen';
import { EndingScreen } from '@/components/ending/EndingScreen';
import { InventoryPanel } from '@/components/inventory/InventoryPanel';
import { ShopPanel } from '@/components/inventory/ShopPanel';
import { RelationshipsPanel } from '@/components/relationships/RelationshipsPanel';
import { StatusPanel } from '@/components/status/StatusPanel';
import { SchoolMapPanel } from '@/components/map/SchoolMapPanel';
import { SaveLoadPanel } from '@/components/save/SaveLoadPanel';
import { SettingsModal } from '@/components/settings/SettingsModal';
import { PauseMenu } from '@/components/menu/PauseMenu';
import { AudioService } from '@/services/audio/AudioService';
import { GameController } from '@/services/game/GameController';
import { useAppDispatch, useAppSelector, useAppStore } from '@/store/hooks';
import { replaceGameState } from '@/store/gameSlice';
import { setSettings } from '@/store/settingsSlice';
import { loadSettings } from '@/services/settings/SettingsService';
import type { GameSave, LocationId } from '@/types/game';

export function GameRoot() {
  const store = useAppStore();
  const dispatch = useAppDispatch();
  const [bridge] = useState(() => new GameEventBridge());
  const [controller] = useState(() => new GameController(store, bridge));
  const [audio] = useState(() => new AudioService());

  const player = useAppSelector((s) => s.game.save.player);
  const dialogue = useAppSelector((s) => s.ui.dialogue);
  const activeModal = useAppSelector((s) => s.ui.activeModal);
  const activeEnding = useAppSelector((s) => s.ui.activeEnding);
  const inspectMessage = useAppSelector((s) => s.ui.inspectMessage);

  useEffect(() => {
    const initialSettings = loadSettings();
    dispatch(setSettings(initialSettings));
    audio.applySettings(initialSettings);
    controller.attach();

    const unlock = () => audio.unlockAndStart();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });

    const unsubSfx = bridge.on('sfx:play', ({ id }) => {
      audio.playSfx(id);
    });
    const unsubLoc = bridge.on('location:entered', ({ locationId }) => {
      audio.setMood(locationId === 'entrance' || locationId === 'rooftop' ? 'outdoor' : 'indoor');
    });

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('continue') === '1') {
        controller.continueLatestSave();
      }
      if (process.env.NEXT_PUBLIC_E2E === '1' || process.env.NODE_ENV !== 'production') {
        (window as unknown as { __SLS_TEST__?: unknown }).__SLS_TEST__ = {
          getState: () => store.getState(),
          jumpToDay7: () => {
            const cur: GameSave = store.getState().game.save;
            const day7: GameSave = {
              ...cur,
              gameTime: { day: 7, hour: 7, minute: 0, period: 'arrival' },
              currentLocation: 'entrance',
              player: { ...cur.player, currentLocation: 'entrance', knowledge: 60 },
              counters: {
                ...cur.counters,
                activitiesByType: { class: 3, study: 2, lunch: 2, rest: 1 },
              },
              npcs: cur.npcs.map((n, i) => (i < 2 ? { ...n, friendship: 50 } : n)),
            };
            store.dispatch(replaceGameState(day7));
            bridge.emit('world:loadLocation', { locationId: 'entrance', spawnId: 'default' });
          },
          teleport: (locationId: LocationId) => {
            bridge.emit('world:loadLocation', { locationId, spawnId: 'default' });
          },
          openEndingNow: () => controller.triggerEndingFlow(),
        };
      }
    }

    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      unsubSfx();
      unsubLoc();
      controller.detach();
      audio.dispose();
      bridge.clear();
    };
  }, [audio, bridge, controller, dispatch, store]);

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

      {activeModal === 'inventory' && (
        <InventoryPanel
          onUseItem={(id) => controller.useItem(id)}
          onClose={() => controller.closeModal()}
        />
      )}

      {activeModal === 'shop' && (
        <ShopPanel
          onBuyItem={(id) => controller.buyItem(id)}
          onClose={() => controller.closeModal()}
        />
      )}

      {activeModal === 'relationships' && (
        <RelationshipsPanel onClose={() => controller.closeModal()} />
      )}

      {activeModal === 'status' && <StatusPanel onClose={() => controller.closeModal()} />}

      {activeModal === 'map' && <SchoolMapPanel onClose={() => controller.closeModal()} />}

      {activeModal === 'save' && (
        <SaveLoadPanel
          onSaveSlot={(slot) => controller.saveToSlot(slot)}
          onLoadSlot={(slot) => controller.loadFromSlot(slot)}
          onClose={() => controller.closeModal()}
        />
      )}

      {activeModal === 'settings' && (
        <SettingsModal
          onClose={() => controller.closeModal()}
          onSettingsUpdated={(next) => audio.applySettings(next)}
        />
      )}

      {activeModal === 'pause' && (
        <PauseMenu
          onResume={() => controller.closeModal()}
          onNavigate={(modal) => controller.openModal(modal)}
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
    </main>
  );
}
