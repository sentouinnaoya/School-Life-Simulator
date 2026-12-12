import { ACADEMIC_TIERS, type AcademicTier } from '@/constants/game';
import type { GameSave } from '@/types/game';

export function getAcademicTier(knowledge: number): AcademicTier {
  const clamped = Math.max(0, Math.min(100, Math.round(knowledge)));
  return (
    ACADEMIC_TIERS.find((t) => clamped >= t.min && clamped <= t.max) ??
    ACADEMIC_TIERS[0]!
  );
}

export function hasStudyTextbook(state: GameSave): boolean {
  return state.inventory.some((i) => i.id === 'textbook' && i.quantity > 0);
}

export function calculateStudyKnowledgeGain(baseGain: number, hasTextbook: boolean): number {
  return hasTextbook ? Math.round(baseGain * 1.5) : baseGain;
}

export function passedMidtermQuiz(state: GameSave): boolean {
  return Boolean(state.storyFlags.quiz_taken) && (state.counters.quizScore >= 1 || state.player.knowledge >= 50);
}
