'use client';

import { useState } from 'react';
import { checkActivityAvailability } from '@/game/systems/ActivitySystem';
import { formatTime } from '@/game/systems/TimeSystem';
import { useAppSelector } from '@/store/hooks';
import type { NpcId } from '@/types/game';

interface EveningScreenProps {
  onPerformEveningActivity: (activityId: 'evening_study' | 'evening_relax') => void;
  onMessageFriend: (npcId: NpcId) => void;
  onSleep: () => void;
}

const FRIENDS: Array<{ id: NpcId; label: string }> = [
  { id: 'aiko', label: 'Aiko Tanaka' },
  { id: 'yuki', label: 'Yuki Nakamura' },
  { id: 'ren', label: 'Ren Sato' },
  { id: 'kaito', label: 'Kaito Suzuki' },
];

export function EveningScreen({
  onPerformEveningActivity,
  onMessageFriend,
  onSleep,
}: EveningScreenProps) {
  const save = useAppSelector((s) => s.game.save);
  const [showFriends, setShowFriends] = useState(false);

  const studyAvail = checkActivityAvailability(save, 'evening_study');
  const isLate = save.gameTime.hour >= 22;
  const canMsg = !isLate && save.player.energy >= 10;

  return (
    <div
      data-testid="evening-screen"
      className="fixed inset-0 z-30 flex items-center justify-center bg-navy-dark/90 p-4"
    >
      <div className="w-full max-w-xl rounded-3xl border-2 border-sakura bg-blush p-7 text-navy shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <span className="rounded-full bg-navy px-3 py-1 text-xs font-bold text-cream">
              ☾ EVENING AT HOME · DAY {save.gameTime.day}
            </span>
            <h2 className="mt-2 text-2xl font-bold">
              {isLate ? 'Time to Sleep' : 'A Quiet Evening After School'}
            </h2>
          </div>
          <div className="rounded-xl bg-navy px-4 py-2 text-right text-cream">
            <div className="text-lg font-bold">{formatTime(save.gameTime)}</div>
            <div className="text-[11px] text-sakura">⚡ {save.player.energy} · ♥ {save.player.happiness}</div>
          </div>
        </div>

        <p className="mt-2 text-sm text-navy/80">
          {isLate
            ? 'It is past 22:00. Get a good night’s sleep to recover full energy and start tomorrow refreshed!'
            : 'How would you like to spend your evening before turning in for the night?'}
        </p>

        {!isLate && (
          <div className="mt-5 space-y-2.5">
            <button
              type="button"
              disabled={!studyAvail.ok}
              onClick={() => onPerformEveningActivity('evening_study')}
              className="flex w-full cursor-pointer items-center justify-between rounded-xl border-2 border-sakura bg-white px-4 py-3 text-left transition hover:bg-blush disabled:cursor-not-allowed disabled:opacity-50"
            >
              <div>
                <div className="font-bold">Study at Home</div>
                <div className="text-xs text-navy/75">
                  Review today&apos;s notes (+6 Knowledge, -15 Energy, 60 min)
                </div>
              </div>
              <span className="rounded-lg bg-navy px-3 py-1 text-xs font-bold text-cream">
                Study
              </span>
            </button>

            <button
              type="button"
              onClick={() => onPerformEveningActivity('evening_relax')}
              className="flex w-full cursor-pointer items-center justify-between rounded-xl border-2 border-sakura bg-white px-4 py-3 text-left transition hover:bg-blush"
            >
              <div>
                <div className="font-bold">Relax &amp; Listen to Music</div>
                <div className="text-xs text-navy/75">
                  Unwind with warm tea (+15 Energy, +8 Happiness, 60 min)
                </div>
              </div>
              <span className="rounded-lg bg-navy px-3 py-1 text-xs font-bold text-cream">
                Relax
              </span>
            </button>

            <div className="rounded-xl border-2 border-sakura bg-white p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold">Message a Classmate</div>
                  <div className="text-xs text-navy/75">
                    Chat about school (+4 Friendship, +5 Happiness, -10 Energy, 60 min)
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!canMsg}
                  onClick={() => setShowFriends((v) => !v)}
                  className="cursor-pointer rounded-lg bg-navy px-3 py-1 text-xs font-bold text-cream disabled:opacity-45"
                >
                  {showFriends ? 'Hide' : 'Choose'}
                </button>
              </div>
              {showFriends && canMsg && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {FRIENDS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        onMessageFriend(f.id);
                        setShowFriends(false);
                      }}
                      className="cursor-pointer rounded-lg border border-sakura bg-blush py-1.5 text-xs font-bold text-navy hover:bg-sakura/30"
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        <button
          type="button"
          data-testid="sleep-button"
          onClick={onSleep}
          className="mt-6 w-full cursor-pointer rounded-xl bg-navy py-3.5 text-base font-bold text-cream shadow-md transition hover:bg-navy-dark"
        >
          {save.gameTime.day >= 6
            ? 'Sleep → Wake Up for Day 7 Sakura Festival! ✿'
            : `Sleep → Begin Day ${save.gameTime.day + 1} (Restores 100 Energy & Autosaves)`}
        </button>
      </div>
    </div>
  );
}
