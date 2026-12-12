import { createNewGameState } from '@/constants/game';
import {
  dialogueDoneFlag,
  formatDialogueText,
  getAllDialogues,
  selectDialogueForNpc,
} from '@/game/systems/DialogueSystem';

describe('DialogueSystem', () => {
  it('validates every dialogue script has a valid start node and valid choice/next targets', () => {
    const scripts = getAllDialogues();
    expect(scripts.length).toBeGreaterThanOrEqual(25);
    for (const s of scripts) {
      expect(s.nodes[s.start]).toBeDefined();
      for (const node of Object.values(s.nodes)) {
        if (node.next) expect(s.nodes[node.next]).toBeDefined();
        for (const ch of node.choices ?? []) {
          if (ch.next) expect(s.nodes[ch.next]).toBeDefined();
        }
      }
    }
  });

  it('selects highest-priority matching dialogue and respects once flags', () => {
    let state = createNewGameState('Haruki');
    const first = selectDialogueForNpc(state, 'aiko');
    expect(first?.id).toBe('aiko_day1_morning');

    state = {
      ...state,
      storyFlags: { [dialogueDoneFlag('aiko_day1_morning')]: true },
    };
    const second = selectDialogueForNpc(state, 'aiko');
    expect(second?.id).toBe('aiko_default');

    // Raising friendship to 20 unlocks aiko_ev1 (priority 90)
    const highFriend = {
      ...state,
      npcs: state.npcs.map((n) => (n.id === 'aiko' ? { ...n, friendship: 25 } : n)),
    };
    expect(selectDialogueForNpc(highFriend, 'aiko')?.id).toBe('aiko_ev1');
  });

  it('formats {player} placeholder with custom student name', () => {
    const state = createNewGameState('Sora');
    expect(formatDialogueText('Good morning, {player}!', state)).toBe('Good morning, Sora!');
  });
});
