'use client';

import charactersData from '@/data/characters.json';
import { LOCATION_LABELS } from '@/constants/game';
import { getFriendshipTier } from '@/game/systems/FriendshipSystem';
import { useAppSelector } from '@/store/hooks';
import type { LocationId } from '@/types/game';

interface RelationshipsPanelProps {
  onClose: () => void;
}

export function RelationshipsPanel({ onClose }: RelationshipsPanelProps) {
  const npcs = useAppSelector((s) => s.game.save.npcs);
  const completedEvents = useAppSelector((s) => s.game.save.completedEvents);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-navy/65 p-4">
      <div
        data-testid="relationships-panel"
        className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border-2 border-sakura bg-blush p-6 text-navy shadow-2xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <span className="rounded-md bg-navy px-2.5 py-0.5 text-xs font-bold text-cream">
              SAKURA ACADEMY ROSTER
            </span>
            <h2 className="mt-1 text-xl font-bold">Relationships &amp; Character Events</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg px-2.5 py-1 text-sm font-bold text-navy/70 hover:bg-sakura/20"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {charactersData.main.map((meta) => {
            const state = npcs.find((n) => n.id === meta.id);
            const score = state?.friendship ?? 0;
            const tier = getFriendshipTier(score);
            const locText =
              !state || state.currentLocation === 'home'
                ? 'At Home'
                : LOCATION_LABELS[state.currentLocation as LocationId];

            return (
              <div
                key={meta.id}
                className="relative flex gap-4 overflow-hidden rounded-2xl border-2 border-sakura bg-[#FFF8F6] p-4 shadow-sm"
              >
                {/* Blossom corner accent */}
                <span
                  className="pointer-events-none absolute top-2 right-3 text-lg text-sakura/80"
                  aria-hidden="true"
                >
                  ✿
                </span>

                {/* Anime Portrait */}
                <div className="flex h-36 w-28 shrink-0 items-end justify-center overflow-hidden rounded-xl border border-sakura/60 bg-blush">
                  <img
                    src={`${meta.portraitBase}/neutral.png`}
                    alt={meta.name}
                    className="h-36 w-28 object-contain object-bottom"
                  />
                </div>

                {/* Details */}
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <div className="inline-block rounded-lg bg-navy px-3 py-0.5 text-sm font-bold text-cream">
                      {meta.name}
                    </div>
                    <div className="mt-1 text-xs font-bold text-navy">{meta.role}</div>
                    <div className="text-[11px] italic text-sakura-deep">{meta.personalityLine}</div>
                    <div className="mt-1 text-[11px] text-navy/70">Now at: {locText}</div>
                  </div>

                  {/* Friendship bar */}
                  <div className="mt-2">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-navy">{tier.label}</span>
                      <span className="text-sakura-deep">{score} / 100</span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-navy/15">
                      <div
                        className="h-full rounded-full bg-sakura transition-all"
                        style={{ width: `${score}%` }}
                      />
                    </div>
                    <p className="mt-1 text-[10px] text-navy/70">{tier.description}</p>
                  </div>

                  {/* Character Events checklist */}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {meta.events.map((ev) => {
                      const done = completedEvents.includes(ev.id);
                      const ready = !done && score >= ev.minFriendship;
                      return (
                        <span
                          key={ev.id}
                          title={`${ev.title} (Friendship ${ev.minFriendship}+)`}
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            done
                              ? 'bg-leaf/25 text-slate'
                              : ready
                                ? 'bg-gold/30 text-navy'
                                : 'bg-navy/10 text-navy/60'
                          }`}
                        >
                          {done ? '✓ ' : ready ? '★ ' : '🔒 '}
                          {ev.title}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
