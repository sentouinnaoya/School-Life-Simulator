'use client';

import { useEffect, useRef } from 'react';
import type * as Phaser from 'phaser';
import type { GameEventBridge } from '@/game/bridge/GameEventBridge';
import type { LocationId, PlayerAppearance } from '@/types/game';

interface PhaserGameProps {
  bridge: GameEventBridge;
  initialLocation: LocationId;
  initialAppearance: PlayerAppearance;
}

export function PhaserGame({ bridge, initialLocation, initialAppearance }: PhaserGameProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const initLocationRef = useRef(initialLocation);
  const initAppearanceRef = useRef(initialAppearance);

  useEffect(() => {
    if (gameRef.current || !hostRef.current) return;
    let cancelled = false;

    import('@/game/config/createGame').then(({ createGame }) => {
      if (cancelled || !hostRef.current) return;
      gameRef.current = createGame({
        parent: hostRef.current,
        bridge,
        initialLocation: initLocationRef.current,
        initialAppearance: initAppearanceRef.current,
      });
    });

    return () => {
      cancelled = true;
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, [bridge]);

  return (
    <div
      ref={hostRef}
      data-testid="phaser-container"
      className="absolute inset-0 h-full w-full overflow-hidden"
    />
  );
}
