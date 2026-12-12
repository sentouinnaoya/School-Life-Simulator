import { SAVE_VERSION } from '@/constants/game';
import { SaveError, validateAndMigrateSave } from '@/services/save/migrations';
import type { GameSave, LocationId } from '@/types/game';

const DB_NAME = 'sls_db';
const DB_VERSION = 1;
const STORE_NAME = 'saves';

export type SaveSlotId = 'auto' | 'slot1' | 'slot2' | 'slot3';

export const ALL_SAVE_SLOTS: SaveSlotId[] = ['auto', 'slot1', 'slot2', 'slot3'];

export interface SaveSlotSummary {
  slotId: SaveSlotId;
  exists: boolean;
  corrupted?: boolean;
  errorMessage?: string;
  playerName?: string;
  day?: number;
  hour?: number;
  minute?: number;
  location?: LocationId;
  savedAt?: string;
}

function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(
      new SaveError('storage_error', 'IndexedDB is unavailable in this browser environment.'),
    );
  }
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () =>
      reject(new SaveError('storage_error', 'Failed to open local save database.'));
  });
}

async function putRaw(slotId: SaveSlotId, payload: unknown): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(payload, slotId);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(new SaveError('storage_error', 'Failed to write save slot.'));
    };
  });
}

async function getRaw(slotId: SaveSlotId): Promise<unknown> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(slotId);
    req.onsuccess = () => {
      db.close();
      resolve(req.result);
    };
    req.onerror = () => {
      db.close();
      reject(new SaveError('storage_error', 'Failed to read save slot.'));
    };
  });
}

async function deleteRaw(slotId: SaveSlotId): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(slotId);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(new SaveError('storage_error', 'Failed to delete save slot.'));
    };
  });
}

export async function saveGameToSlot(slotId: SaveSlotId, state: GameSave): Promise<GameSave> {
  const stamped: GameSave = {
    ...state,
    version: SAVE_VERSION,
    savedAt: new Date().toISOString(),
  };
  const validated = validateAndMigrateSave(stamped);
  await putRaw(slotId, validated);
  return validated;
}

export async function loadGameFromSlot(slotId: SaveSlotId): Promise<GameSave> {
  const raw = await getRaw(slotId);
  if (raw === undefined || raw === null) {
    throw new SaveError('not_found', 'This save slot is empty.');
  }
  return validateAndMigrateSave(raw);
}

export async function deleteSaveSlot(slotId: SaveSlotId): Promise<void> {
  await deleteRaw(slotId);
}

export async function listSaveSlots(): Promise<SaveSlotSummary[]> {
  const results: SaveSlotSummary[] = [];
  for (const slotId of ALL_SAVE_SLOTS) {
    try {
      const raw = await getRaw(slotId);
      if (raw === undefined || raw === null) {
        results.push({ slotId, exists: false });
        continue;
      }
      const save = validateAndMigrateSave(raw);
      results.push({
        slotId,
        exists: true,
        playerName: save.player.name,
        day: save.gameTime.day,
        hour: save.gameTime.hour,
        minute: save.gameTime.minute,
        location: save.currentLocation,
        savedAt: save.savedAt,
      });
    } catch (err) {
      results.push({
        slotId,
        exists: true,
        corrupted: true,
        errorMessage: err instanceof Error ? err.message : 'Corrupted save data.',
      });
    }
  }
  return results;
}

export async function loadLatestSave(): Promise<GameSave | null> {
  const summaries = await listSaveSlots();
  const valid = summaries
    .filter((s) => s.exists && !s.corrupted && s.savedAt)
    .sort((a, b) => (b.savedAt ?? '').localeCompare(a.savedAt ?? ''));
  const latest = valid[0];
  if (!latest) return null;
  return loadGameFromSlot(latest.slotId);
}

export async function hasAnyValidSave(): Promise<boolean> {
  try {
    const summaries = await listSaveSlots();
    return summaries.some((s) => s.exists && !s.corrupted);
  } catch {
    return false;
  }
}

export async function writeCorruptSlotForTest(slotId: SaveSlotId, payload: unknown): Promise<void> {
  await putRaw(slotId, payload);
}
