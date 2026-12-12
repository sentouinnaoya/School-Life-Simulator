'use client';

import { getAcademicTier } from '@/game/systems/AcademicSystem';
import { getEndingDefinition } from '@/game/systems/EndingSystem';
import { useAppSelector } from '@/store/hooks';

interface StatusPanelProps {
  onClose: () => void;
}

export function StatusPanel({ onClose }: StatusPanelProps) {
  const save = useAppSelector((s) => s.game.save);
  const { player, counters, unlockedEndings } = save;
  const academic = getAcademicTier(player.knowledge);

  const bars = [
    { label: 'Energy', value: player.energy, color: 'bg-leaf' },
    { label: 'Happiness', value: player.happiness, color: 'bg-sakura' },
    { label: 'Knowledge', value: player.knowledge, color: 'bg-[#5B85C9]' },
    { label: 'Reputation', value: player.reputation, color: 'bg-gold' },
  ];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-navy/65 p-4">
      <div
        data-testid="status-panel"
        className="w-full max-w-lg rounded-2xl border-2 border-sakura bg-blush p-6 text-navy shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <span className="rounded-md bg-navy px-2.5 py-0.5 text-xs font-bold text-cream">
              STUDENT ID · YEAR 2, CLASS A
            </span>
            <h2 className="mt-1 text-xl font-bold">{player.name}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg px-2.5 py-1 text-sm font-bold text-navy/70 hover:bg-sakura/20"
          >
            ✕
          </button>
        </div>

        <div className="space-y-3 rounded-xl border-2 border-sakura/70 bg-white p-4">
          {bars.map((b) => (
            <div key={b.label}>
              <div className="flex justify-between text-xs font-bold">
                <span>{b.label}</span>
                <span>{b.value} / 100</span>
              </div>
              <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-navy/15">
                <div className={`h-full rounded-full ${b.color}`} style={{ width: `${b.value}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-sakura/60 bg-white p-3">
            <div className="font-bold text-navy/65">Academic Standing</div>
            <div className="mt-0.5 text-base font-bold text-navy">{academic.label}</div>
          </div>
          <div className="rounded-xl border border-sakura/60 bg-white p-3">
            <div className="font-bold text-navy/65">Pocket Money</div>
            <div className="mt-0.5 text-base font-bold text-navy">¥{player.money}</div>
          </div>
          <div className="rounded-xl border border-sakura/60 bg-white p-3">
            <div className="font-bold text-navy/65">Classes Attended</div>
            <div className="mt-0.5 text-base font-bold text-navy">{counters.classesAttended}</div>
          </div>
          <div className="rounded-xl border border-sakura/60 bg-white p-3">
            <div className="font-bold text-navy/65">Festival Prep / Assignments</div>
            <div className="mt-0.5 text-base font-bold text-navy">
              {counters.festivalPrepCount} prep · {counters.assignmentsCompleted} tasks
            </div>
          </div>
        </div>

        {unlockedEndings.length > 0 && (
          <div className="mt-4 rounded-xl border border-sakura/60 bg-white p-3">
            <div className="mb-1 text-xs font-bold text-navy/70">Unlocked Endings</div>
            <div className="flex flex-wrap gap-1.5">
              {unlockedEndings.map((eid) => (
                <span key={eid} className="rounded bg-navy px-2 py-0.5 text-[11px] font-bold text-cream">
                  ★ {getEndingDefinition(eid).title}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
