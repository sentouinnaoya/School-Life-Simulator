'use client';

import Link from 'next/link';
import type { ActiveModal } from '@/store/uiSlice';

interface PauseMenuProps {
  onResume: () => void;
  onNavigate: (modal: NonNullable<ActiveModal>) => void;
}

export function PauseMenu({ onResume, onNavigate }: PauseMenuProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-navy/65 p-4">
      <div
        data-testid="pause-menu"
        className="w-full max-w-xs rounded-2xl border-2 border-sakura bg-blush p-6 text-navy shadow-2xl"
      >
        <div className="mb-4 text-center">
          <span className="rounded-full bg-navy px-3 py-0.5 text-[10px] font-bold tracking-wider text-cream">
            SAKURA ACADEMY
          </span>
          <h2 className="mt-1.5 text-xl font-bold">Game Menu</h2>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onResume}
            className="cursor-pointer rounded-[10px] bg-navy py-2.5 text-sm font-bold text-cream hover:bg-navy-dark"
          >
            Resume Game
          </button>
          <button
            type="button"
            onClick={() => onNavigate('inventory')}
            className="cursor-pointer rounded-[10px] border-2 border-sakura bg-white py-2 text-sm font-bold text-navy hover:bg-blush"
          >
            Inventory (I)
          </button>
          <button
            type="button"
            onClick={() => onNavigate('relationships')}
            className="cursor-pointer rounded-[10px] border-2 border-sakura bg-white py-2 text-sm font-bold text-navy hover:bg-blush"
          >
            Relationships
          </button>
          <button
            type="button"
            onClick={() => onNavigate('status')}
            className="cursor-pointer rounded-[10px] border-2 border-sakura bg-white py-2 text-sm font-bold text-navy hover:bg-blush"
          >
            Character Status
          </button>
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="cursor-pointer rounded-[10px] border-2 border-sakura bg-white py-2 text-sm font-bold text-navy hover:bg-blush"
          >
            Campus Map
          </button>
          <button
            type="button"
            onClick={() => onNavigate('save')}
            className="cursor-pointer rounded-[10px] border-2 border-sakura bg-white py-2 text-sm font-bold text-navy hover:bg-blush"
          >
            Save / Load Game
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="cursor-pointer rounded-[10px] border-2 border-sakura bg-white py-2 text-sm font-bold text-navy hover:bg-blush"
          >
            Settings
          </button>
          <Link
            href="/"
            onClick={onResume}
            className="mt-1 rounded-[10px] border border-navy/30 bg-cream py-2 text-center text-xs font-bold text-navy hover:bg-sakura/20"
          >
            Return to Main Menu
          </Link>
        </div>
      </div>
    </div>
  );
}
