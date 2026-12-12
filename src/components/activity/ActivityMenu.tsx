'use client';

import {
  checkActivityAvailability,
  getActivityById,
} from '@/game/systems/ActivitySystem';
import { useAppSelector } from '@/store/hooks';

interface ActivityMenuProps {
  onPerform: (activityId: string) => void;
  onClose: () => void;
}

export function ActivityMenu({ onPerform, onClose }: ActivityMenuProps) {
  const menu = useAppSelector((s) => s.ui.activityMenu);
  const save = useAppSelector((s) => s.game.save);

  if (!menu) return null;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-navy/60 p-4">
      <div
        data-testid="activity-menu"
        className="w-full max-w-lg rounded-2xl border-2 border-sakura bg-blush p-6 text-navy shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <span className="rounded-md bg-navy px-2.5 py-0.5 text-xs font-bold text-cream">
              ACTIVITIES
            </span>
            <h2 className="mt-1 text-xl font-bold">{menu.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg px-2.5 py-1 text-sm font-bold text-navy/70 hover:bg-sakura/20"
          >
            ✕
          </button>
        </div>

        <div className="space-y-3">
          {menu.activityIds.map((id) => {
            const act = getActivityById(id);
            if (!act) return null;
            const avail = checkActivityAvailability(save, id);

            return (
              <div
                key={id}
                className={`rounded-xl border-2 p-4 transition ${
                  avail.ok
                    ? 'border-sakura bg-white'
                    : 'border-navy/20 bg-white/60 opacity-75'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-navy">{act.name}</h3>
                    <p className="mt-0.5 text-xs text-navy/80">{act.description}</p>
                    <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-bold">
                      <span className="rounded bg-blush px-2 py-0.5 text-navy">
                        ⏱ {act.durationMinutes} min
                      </span>
                      {act.energyCost > 0 && (
                        <span className="rounded bg-blush px-2 py-0.5 text-navy">
                          ⚡ -{act.energyCost} Energy
                        </span>
                      )}
                      {act.moneyCost && (
                        <span className="rounded bg-blush px-2 py-0.5 text-navy">
                          💴 ¥{act.moneyCost}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!avail.ok}
                    onClick={() => onPerform(id)}
                    className="shrink-0 cursor-pointer rounded-[10px] bg-navy px-4 py-2 text-xs font-bold text-cream hover:bg-navy-dark disabled:cursor-not-allowed disabled:bg-navy/40"
                  >
                    Start
                  </button>
                </div>
                {!avail.ok && (
                  <p className="mt-2 text-xs font-bold text-sakura-deep">• {avail.reason}</p>
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full cursor-pointer rounded-[10px] border-2 border-sakura bg-white py-2 text-sm font-bold text-navy hover:bg-blush"
        >
          Back to School
        </button>
      </div>
    </div>
  );
}
