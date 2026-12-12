import {
  createInitialCounters,
  DAILY_ALLOWANCE,
  DEFAULT_APPEARANCE,
  SAVE_VERSION,
} from '@/constants/game';
import { GameSaveSchema } from '@/services/save/schema';
import type { GameSave } from '@/types/game';

export type SaveErrorCode = 'corrupted' | 'incompatible' | 'not_found' | 'storage_error';

export class SaveError extends Error {
  readonly code: SaveErrorCode;

  constructor(code: SaveErrorCode, message: string) {
    super(message);
    this.name = 'SaveError';
    this.code = code;
  }
}

type MigrationFn = (raw: Record<string, unknown>) => Record<string, unknown>;

const MIGRATIONS: Record<number, MigrationFn> = {
  // Example migration from legacy v0 saves (missing newer fields like counters/money/appearance)
  0: (raw) => {
    const player = (raw.player ?? {}) as Record<string, unknown>;
    const npcs = Array.isArray(raw.npcs) ? (raw.npcs as Array<Record<string, unknown>>) : [];
    return {
      ...raw,
      version: 1,
      savedAt: typeof raw.savedAt === 'string' ? raw.savedAt : new Date().toISOString(),
      player: {
        ...player,
        money: typeof player.money === 'number' ? player.money : DAILY_ALLOWANCE,
        appearance: player.appearance ?? { ...DEFAULT_APPEARANCE },
      },
      npcs: npcs.map((n) => ({
        ...n,
        personalityLine:
          typeof n.personalityLine === 'string' ? n.personalityLine : 'Friendly classmate.',
        giftedToday: Boolean(n.giftedToday),
        talkedToday: Boolean(n.talkedToday),
      })),
      counters: raw.counters ?? createInitialCounters(),
      metNpcs: Array.isArray(raw.metNpcs) ? raw.metNpcs : [],
      attendedBlocksToday: Array.isArray(raw.attendedBlocksToday) ? raw.attendedBlocksToday : [],
    };
  },
};

export function validateAndMigrateSave(raw: unknown): GameSave {
  if (!raw || typeof raw !== 'object') {
    throw new SaveError('corrupted', 'Save file is empty or unreadable.');
  }
  const obj = raw as Record<string, unknown>;
  const rawVersion = typeof obj.version === 'number' ? obj.version : -1;

  if (!Number.isInteger(rawVersion) || rawVersion < 0) {
    throw new SaveError('corrupted', 'Save file is missing a valid version number.');
  }
  if (rawVersion > SAVE_VERSION) {
    throw new SaveError(
      'incompatible',
      `Save file version (${rawVersion}) is newer than this game supports (v${SAVE_VERSION}).`,
    );
  }

  let current: Record<string, unknown> = { ...obj };
  let v = rawVersion;
  while (v < SAVE_VERSION) {
    const migrateFn = MIGRATIONS[v];
    if (!migrateFn) {
      throw new SaveError(
        'incompatible',
        `Cannot migrate save data from version ${v} to version ${SAVE_VERSION}.`,
      );
    }
    current = migrateFn(current);
    v++;
  }

  const parsed = GameSaveSchema.safeParse(current);
  if (!parsed.success) {
    throw new SaveError(
      'corrupted',
      'Save data failed integrity validation and cannot be loaded safely.',
    );
  }
  return parsed.data;
}
