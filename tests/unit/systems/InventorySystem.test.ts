import { createNewGameState } from '@/constants/game';
import {
  addItemToInventory,
  buyItemFromShop,
  consumeInventoryItem,
  removeItemFromInventory,
} from '@/game/systems/InventorySystem';

describe('InventorySystem', () => {
  it('adds, stacks, and removes items accurately', () => {
    let state = createNewGameState('Haruki');
    state = addItemToInventory(state, 'sandwich', 2);
    expect(state.inventory.find((i) => i.id === 'sandwich')?.quantity).toBe(2);

    state = removeItemFromInventory(state, 'sandwich', 1);
    expect(state.inventory.find((i) => i.id === 'sandwich')?.quantity).toBe(1);

    state = removeItemFromInventory(state, 'sandwich', 1);
    expect(state.inventory.find((i) => i.id === 'sandwich')).toBeUndefined();
  });

  it('buys items deducting pocket money and consumes food to restore energy', () => {
    let state = createNewGameState('Haruki');
    state = { ...state, player: { ...state.player, energy: 60 } };

    const bought = buyItemFromShop(state, 'sandwich');
    expect(bought.ok).toBe(true);
    expect(bought.state.player.money).toBe(300);

    const used = consumeInventoryItem(bought.state, 'sandwich');
    expect(used.ok).toBe(true);
    expect(used.state.player.energy).toBe(85);
    expect(used.state.inventory.find((i) => i.id === 'sandwich')).toBeUndefined();
  });
});
