import { createNewGameState } from '@/constants/game';
import { checkActivityAvailability, performActivity } from '@/game/systems/ActivitySystem';

describe('ActivitySystem', () => {
  it('enforces class schedule windows and prevents duplicate attendance per period', () => {
    let state = createNewGameState('Haruki');
    // 07:00 arrival -> cannot attend class yet
    expect(checkActivityAvailability(state, 'attend_class').ok).toBe(false);

    // 08:10 morning_class -> can attend
    state = { ...state, gameTime: { day: 1, hour: 8, minute: 10, period: 'morning_class' } };
    const first = performActivity(state, 'attend_class');
    expect(first.ok).toBe(true);
    expect(first.state.player.energy).toBe(90);
    expect(first.state.player.knowledge).toBe(26);
    expect(first.state.counters.classesAttended).toBe(1);
    expect(first.state.gameTime.hour).toBe(9);
    expect(first.state.gameTime.minute).toBe(10);

    // Still morning_class -> cannot double-attend same block
    expect(checkActivityAvailability(first.state, 'attend_class').ok).toBe(false);
  });

  it('applies +50% knowledge bonus when studying with a Study Guide Textbook', () => {
    const state = createNewGameState('Haruki');
    const withBook = {
      ...state,
      inventory: [
        ...state.inventory,
        { id: 'textbook', name: 'Study Guide Textbook', description: '', type: 'study' as const, quantity: 1 },
      ],
    };
    const res = performActivity(withBook, 'study_library');
    expect(res.ok).toBe(true);
    expect(res.state.player.knowledge).toBe(state.player.knowledge + 11);
    expect(res.state.player.energy).toBe(85);
  });

  it('blocks activities when energy is too low', () => {
    const tired = {
      ...createNewGameState('Haruki'),
      player: { ...createNewGameState('Haruki').player, energy: 5 },
    };
    const avail = checkActivityAvailability(tired, 'sports_training');
    expect(avail.ok).toBe(false);
  });
});
