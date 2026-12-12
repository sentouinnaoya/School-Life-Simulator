import endingsData from '@/data/endings.json';
import { passedMidtermQuiz } from '@/game/systems/AcademicSystem';
import type { EndingId, GameSave, NpcId } from '@/types/game';

export interface EndingDefinition {
  id: EndingId;
  title: string;
  subtitle: string;
  badge: string;
  epilogue: string;
}

const ENDINGS = endingsData.endings as unknown as EndingDefinition[];
const STUDENT_NPCS: NpcId[] = ['aiko', 'yuki', 'ren', 'kaito'];

export function getAllEndings(): EndingDefinition[] {
  return ENDINGS;
}

export function getEndingDefinition(id: EndingId): EndingDefinition {
  return ENDINGS.find((e) => e.id === id) ?? ENDINGS[ENDINGS.length - 1]!;
}

export function getChosenFestivalPartner(state: GameSave): NpcId | null {
  for (const id of STUDENT_NPCS) {
    if (state.storyFlags[`festival_partner_${id}`]) return id;
  }
  return null;
}

function completedAllPersonalEvents(state: GameSave, npcId: NpcId): boolean {
  return (
    state.completedEvents.includes(`${npcId}_ev1`) &&
    state.completedEvents.includes(`${npcId}_ev2`) &&
    state.completedEvents.includes(`${npcId}_ev3`)
  );
}

export function computeEnding(state: GameSave): {
  endingId: EndingId;
  partnerId: NpcId | null;
} {
  // 1. Best Friends (student partner >= 80 friendship + all 3 personal events)
  const chosen = getChosenFestivalPartner(state);
  const candidatePartners = chosen ? [chosen] : STUDENT_NPCS;
  for (const npcId of candidatePartners) {
    const npc = state.npcs.find((n) => n.id === npcId);
    if (npc && npc.friendship >= 80 && completedAllPersonalEvents(state, npcId)) {
      return { endingId: 'best_friends', partnerId: npcId };
    }
  }

  // 2. Academic Excellence
  if (
    state.player.knowledge >= 75 &&
    state.counters.classesAttended >= 14 &&
    passedMidtermQuiz(state) &&
    state.counters.assignmentsCompleted >= 1
  ) {
    return { endingId: 'academic_excellence', partnerId: chosen };
  }

  // 3. Popular Student
  const goodFriendsCount = state.npcs.filter((n) => n.friendship >= 40).length;
  if (
    state.player.reputation >= 70 &&
    goodFriendsCount >= 3 &&
    state.counters.festivalPrepCount >= 2
  ) {
    return { endingId: 'popular_student', partnerId: chosen };
  }

  // 4. Balanced School Life
  const distinctActivities = Object.values(state.counters.activitiesByType).filter((v) => v > 0).length;
  if (
    state.player.knowledge >= 50 &&
    goodFriendsCount >= 2 &&
    distinctActivities >= 4
  ) {
    return { endingId: 'balanced_school_life', partnerId: chosen };
  }

  // 5. Fallback
  return { endingId: 'ordinary_week', partnerId: chosen };
}
