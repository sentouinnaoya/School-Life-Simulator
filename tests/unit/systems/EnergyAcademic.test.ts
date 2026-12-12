import { createNewGameState } from '@/constants/game';
import {
  calculateStudyKnowledgeGain,
  getAcademicTier,
  hasStudyTextbook,
} from '@/game/systems/AcademicSystem';
import { canAffordEnergy, restoreEnergy, spendEnergy } from '@/game/systems/EnergySystem';

describe('EnergySystem & AcademicSystem', () => {
  it('spends and restores energy clamped between 0 and 100', () => {
    let state = createNewGameState('Haruki');
    expect(canAffordEnergy(state, 20)).toBe(true);
    state = spendEnergy(state, 95);
    expect(state.player.energy).toBe(5);
    expect(canAffordEnergy(state, 10)).toBe(false);
    state = restoreEnergy(state, 200);
    expect(state.player.energy).toBe(100);
  });

  it('maps knowledge scores to academic levels and calculates textbook study bonus', () => {
    expect(getAcademicTier(10).label).toBe('Beginner');
    expect(getAcademicTier(35).label).toBe('Average');
    expect(getAcademicTier(60).label).toBe('Good');
    expect(getAcademicTier(85).label).toBe('Excellent');

    const state = createNewGameState('Haruki');
    expect(hasStudyTextbook(state)).toBe(false);
    expect(calculateStudyKnowledgeGain(8, false)).toBe(8);
    expect(calculateStudyKnowledgeGain(8, true)).toBe(12);
  });
});
