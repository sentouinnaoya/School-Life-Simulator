import type { GameSave } from '@/types/game';

export const MAX_ENERGY = 100;
export const MIN_ENERGY = 0;

export function clampEnergy(value: number): number {
  return Math.max(MIN_ENERGY, Math.min(MAX_ENERGY, Math.round(value)));
}

export function canAffordEnergy(state: GameSave, cost: number): boolean {
  return state.player.energy >= cost;
}

export function spendEnergy(state: GameSave, cost: number): GameSave {
  return {
    ...state,
    player: {
      ...state.player,
      energy: clampEnergy(state.player.energy - Math.max(0, cost)),
    },
  };
}

export function restoreEnergy(state: GameSave, amount: number): GameSave {
  return {
    ...state,
    player: {
      ...state.player,
      energy: clampEnergy(state.player.energy + Math.max(0, amount)),
    },
  };
}
