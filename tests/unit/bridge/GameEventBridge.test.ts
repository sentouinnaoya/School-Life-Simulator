import { GameEventBridge } from '@/game/bridge/GameEventBridge';

describe('GameEventBridge', () => {
  it('delivers typed payloads and supports unsubscribing', () => {
    const bridge = new GameEventBridge();
    const received: string[] = [];

    const unsub = bridge.on('location:entered', ({ locationId, spawnId }) => {
      received.push(`${locationId}:${spawnId}`);
    });

    bridge.emit('location:entered', { locationId: 'classroom', spawnId: 'from_hallway' });
    expect(received).toEqual(['classroom:from_hallway']);

    unsub();
    bridge.emit('location:entered', { locationId: 'library', spawnId: 'default' });
    expect(received).toEqual(['classroom:from_hallway']);
  });

  it('supports void events and clearing all listeners', () => {
    const bridge = new GameEventBridge();
    const onReady = jest.fn();
    const onPause = jest.fn();

    bridge.on('world:ready', onReady);
    bridge.on('ui:pause', onPause);
    expect(bridge.listenerCount()).toBe(2);

    bridge.emit('world:ready');
    expect(onReady).toHaveBeenCalledTimes(1);

    bridge.clear();
    expect(bridge.listenerCount()).toBe(0);
    bridge.emit('ui:pause');
    expect(onPause).not.toHaveBeenCalled();
  });
});
