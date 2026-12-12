import { FRIENDSHIP_TIERS, type FriendshipTier } from '@/constants/game';
import type { GameSave, NpcId } from '@/types/game';

export function clampFriendship(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function getFriendshipTier(score: number): FriendshipTier {
  const clamped = clampFriendship(score);
  return (
    FRIENDSHIP_TIERS.find((t) => clamped >= t.min && clamped <= t.max) ??
    FRIENDSHIP_TIERS[0]!
  );
}

export function changeFriendship(
  state: GameSave,
  npcId: NpcId,
  delta: number,
): {
  state: GameSave;
  npcName: string;
  previousScore: number;
  newScore: number;
  tierUp: FriendshipTier | null;
} {
  let npcName: string = npcId;
  let previousScore = 0;
  let newScore = 0;
  let tierUp: FriendshipTier | null = null;

  const npcs = state.npcs.map((npc) => {
    if (npc.id !== npcId) return npc;
    npcName = npc.name;
    previousScore = npc.friendship;
    newScore = clampFriendship(npc.friendship + delta);
    const prevTier = getFriendshipTier(previousScore);
    const nextTier = getFriendshipTier(newScore);
    if (nextTier.min > prevTier.min) {
      tierUp = nextTier;
    }
    return { ...npc, friendship: newScore };
  });

  return {
    state: { ...state, npcs },
    npcName,
    previousScore,
    newScore,
    tierUp,
  };
}
