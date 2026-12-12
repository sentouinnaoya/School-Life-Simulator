import { createNewGameState } from '@/constants/game';
import { evaluateAllConditions } from '@/game/systems/conditions';
import { applyEffects } from '@/game/systems/effects';

describe('Conditions & Effects DSL', () => {
  it('evaluates compound conditions accurately', () => {
    const state = createNewGameState('Haruki');
    expect(
      evaluateAllConditions(state, [
        { type: 'day', op: 'eq', value: 1 },
        { type: 'period', is: ['arrival'] },
        { type: 'stat', stat: 'energy', op: 'gte', value: 50 },
        { type: 'hasItem', item: 'notebook', qty: 1 },
      ]),
    ).toBe(true);

    expect(
      evaluateAllConditions(state, [{ type: 'friendship', npc: 'aiko', op: 'gte', value: 50 }]),
    ).toBe(false);
  });

  it('clamps stats and friendship, emits tier-up notices, and updates flags/items', () => {
    const state = createNewGameState('Haruki');
    const res = applyEffects(state, [
      { type: 'stat', stat: 'energy', delta: 50 },
      { type: 'stat', stat: 'knowledge', delta: -999 },
      { type: 'friendship', npc: 'aiko', delta: 15 },
      { type: 'setFlag', flag: 'met_rep', value: true },
      { type: 'giveItem', item: 'sandwich', qty: 2 },
    ]);

    expect(res.state.player.energy).toBe(100);
    expect(res.state.player.knowledge).toBe(0);
    const aiko = res.state.npcs.find((n) => n.id === 'aiko')!;
    expect(aiko.friendship).toBe(25);
    expect(res.state.storyFlags.met_rep).toBe(true);
    expect(res.state.inventory.find((i) => i.id === 'sandwich')?.quantity).toBe(2);
    expect(res.toasts.some((t) => t.text.includes('Acquaintance'))).toBe(true);
  });
});
