import { makeStore } from '@/store';
import { startNewGame, setPlayerLocation } from '@/store/gameSlice';
import { setActiveModal, setPrompt } from '@/store/uiSlice';
import { DEFAULT_APPEARANCE } from '@/constants/game';

describe('Redux store foundation', () => {
  it('initializes a new game with custom name and appearance', () => {
    const store = makeStore();
    store.dispatch(
      startNewGame({
        name: 'Sora',
        appearance: { ...DEFAULT_APPEARANCE, hairColor: 'auburn' },
      }),
    );

    const state = store.getState();
    expect(state.game.initialized).toBe(true);
    expect(state.game.save.player.name).toBe('Sora');
    expect(state.game.save.player.appearance.hairColor).toBe('auburn');
    expect(state.game.save.gameTime).toEqual({
      day: 1,
      hour: 7,
      minute: 0,
      period: 'arrival',
    });
    expect(state.game.save.npcs).toHaveLength(5);
  });

  it('tracks location updates and UI prompts', () => {
    const store = makeStore();
    store.dispatch(setPlayerLocation({ location: 'classroom', position: { x: 100, y: 120 } }));
    store.dispatch(
      setPrompt({ id: 'npc:aiko', kind: 'npc', label: 'Talk to Aiko Tanaka', targetId: 'aiko' }),
    );
    store.dispatch(setActiveModal('pause'));

    const state = store.getState();
    expect(state.game.save.currentLocation).toBe('classroom');
    expect(state.ui.prompt?.label).toBe('Talk to Aiko Tanaka');
    expect(state.ui.activeModal).toBe('pause');
  });
});
