import 'fake-indexeddb/auto';
import { makeStore } from '@/store';
import { startNewGame, replaceGameState } from '@/store/gameSlice';
import { DEFAULT_APPEARANCE } from '@/constants/game';
import { GameEventBridge } from '@/game/bridge/GameEventBridge';
import { GameController } from '@/services/game/GameController';
import { deleteSaveSlot } from '@/services/save/SaveService';

describe('GameController Integration Suite', () => {
  beforeEach(async () => {
    await deleteSaveSlot('auto');
    await deleteSaveSlot('slot1');
  });

  it('triggers Day 1 story event on entering Entrance, updates friendship on dialogue choice, and syncs schedules', () => {
    const store = makeStore();
    const bridge = new GameEventBridge();
    const ctrl = new GameController(store, bridge);
    ctrl.attach();

    store.dispatch(startNewGame({ name: 'Haruki', appearance: DEFAULT_APPEARANCE }));

    const scheduleSpy = jest.fn();
    bridge.on('world:npcSchedule', scheduleSpy);

    bridge.emit('location:entered', { locationId: 'entrance', spawnId: 'default' });
    expect(scheduleSpy).toHaveBeenCalled();

    // Day 1 arrival event (ev_first_day) should open automatically
    expect(store.getState().ui.dialogue?.dialogueId).toBe('ev_first_day');

    // Advance n1 -> n2, pick choice 0 (+4 Yuki friendship), advance n3 -> finish
    const yukiBefore = store.getState().game.save.npcs.find((n) => n.id === 'yuki')!.friendship;
    ctrl.advanceDialogue();
    ctrl.chooseDialogueOption(0);
    ctrl.advanceDialogue();

    const yukiAfter = store.getState().game.save.npcs.find((n) => n.id === 'yuki')!.friendship;
    expect(yukiAfter).toBe(yukiBefore + 4);
    expect(store.getState().game.save.completedEvents).toContain('first_day_school');
    expect(store.getState().ui.dialogue).toBeNull();

    ctrl.detach();
  });

  it('performs activities advancing time & knowledge, buys/uses food, sleeps to Day 2, and preserves state via Save/Load', async () => {
    const store = makeStore();
    const bridge = new GameEventBridge();
    const ctrl = new GameController(store, bridge);
    ctrl.attach();

    store.dispatch(startNewGame({ name: 'Sora', appearance: DEFAULT_APPEARANCE }));
    // Move to 08:10 morning class
    const cur = store.getState().game.save;
    store.dispatch(
      replaceGameState({
        ...cur,
        gameTime: { day: 1, hour: 8, minute: 10, period: 'morning_class' },
      }),
    );

    ctrl.runActivity('attend_class');
    expect(store.getState().game.save.counters.classesAttended).toBe(1);
    expect(store.getState().game.save.player.energy).toBe(90);
    expect(store.getState().game.save.gameTime.hour).toBe(9);

    // Buy & eat a sandwich
    ctrl.buyItem('sandwich');
    expect(store.getState().game.save.player.money).toBe(300);
    ctrl.useItem('sandwich');
    expect(store.getState().game.save.player.energy).toBe(100);

    // Sleep to Day 2
    ctrl.sleepToNextDay();
    expect(store.getState().game.save.gameTime.day).toBe(2);
    expect(store.getState().game.save.player.money).toBe(800);

    // Manual Save -> wipe state -> Load -> verify identical state
    await ctrl.saveToSlot('slot1');
    store.dispatch(startNewGame({ name: 'Reset', appearance: DEFAULT_APPEARANCE }));
    expect(store.getState().game.save.player.name).toBe('Reset');

    await ctrl.loadFromSlot('slot1');
    expect(store.getState().game.save.player.name).toBe('Sora');
    expect(store.getState().game.save.gameTime.day).toBe(2);
    expect(store.getState().game.save.counters.classesAttended).toBe(1);

    ctrl.detach();
  });
});
