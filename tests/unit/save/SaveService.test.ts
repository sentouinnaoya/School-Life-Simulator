import 'fake-indexeddb/auto';
import { createNewGameState } from '@/constants/game';
import { SaveError, validateAndMigrateSave } from '@/services/save/migrations';
import {
  deleteSaveSlot,
  listSaveSlots,
  loadGameFromSlot,
  loadLatestSave,
  saveGameToSlot,
  writeCorruptSlotForTest,
} from '@/services/save/SaveService';

describe('SaveService & Migrations (IndexedDB)', () => {
  beforeEach(async () => {
    await deleteSaveSlot('auto');
    await deleteSaveSlot('slot1');
    await deleteSaveSlot('slot2');
    await deleteSaveSlot('slot3');
  });

  it('saves and loads a full GameSave roundtrip preserving stats, friendships, and flags', async () => {
    const initial = createNewGameState('Renji');
    initial.player.knowledge = 62;
    initial.storyFlags.met_aiko = true;
    initial.npcs[0]!.friendship = 55;

    await saveGameToSlot('slot1', initial);
    const loaded = await loadGameFromSlot('slot1');

    expect(loaded.player.name).toBe('Renji');
    expect(loaded.player.knowledge).toBe(62);
    expect(loaded.storyFlags.met_aiko).toBe(true);
    expect(loaded.npcs[0]!.friendship).toBe(55);

    const latest = await loadLatestSave();
    expect(latest?.player.name).toBe('Renji');
  });

  it('migrates a legacy v0 save payload to v1 cleanly', () => {
    const fresh = createNewGameState('Haruki');
    const legacyV0 = {
      version: 0,
      player: {
        id: 'player',
        name: 'LegacyHaruki',
        age: 16,
        energy: 80,
        happiness: 70,
        knowledge: 40,
        reputation: 30,
        currentLocation: 'classroom',
        position: { x: 100, y: 100 },
      },
      gameTime: fresh.gameTime,
      npcs: fresh.npcs.map(({ personalityLine: _p, giftedToday: _g, talkedToday: _t, ...rest }) => {
        void _p;
        void _g;
        void _t;
        return rest;
      }),
      inventory: fresh.inventory,
      completedEvents: [],
      storyFlags: {},
      unlockedEndings: [],
      currentLocation: 'classroom',
    };

    const migrated = validateAndMigrateSave(legacyV0);
    expect(migrated.version).toBe(1);
    expect(migrated.player.name).toBe('LegacyHaruki');
    expect(migrated.player.money).toBe(500);
    expect(migrated.counters.classesAttended).toBe(0);
  });

  it('rejects corrupted and future-version saves with clear SaveError codes', async () => {
    await writeCorruptSlotForTest('slot2', { version: 1, broken: true });
    await expect(loadGameFromSlot('slot2')).rejects.toThrow(SaveError);
    await expect(loadGameFromSlot('slot2')).rejects.toMatchObject({ code: 'corrupted' });

    expect(() => validateAndMigrateSave({ version: 99 })).toThrow(SaveError);
    try {
      validateAndMigrateSave({ version: 99 });
    } catch (err) {
      expect((err as SaveError).code).toBe('incompatible');
    }

    const slots = await listSaveSlots();
    const slot2 = slots.find((s) => s.slotId === 'slot2');
    expect(slot2?.corrupted).toBe(true);
  });
});
