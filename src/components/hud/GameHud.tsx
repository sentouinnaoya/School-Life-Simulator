'use client';

import { LOCATION_LABELS } from '@/constants/game';
import { formatTime, getPeriodLabel } from '@/game/systems/TimeSystem';
import { useAppSelector } from '@/store/hooks';
import type { ActiveModal } from '@/store/uiSlice';

interface GameHudProps {
  onOpenModal: (modal: NonNullable<ActiveModal>) => void;
  onGoEvening?: () => void;
}

export function GameHud({ onOpenModal, onGoEvening }: GameHudProps) {
  const playerName = useAppSelector((s) => s.game.save.player.name);
  const energy = useAppSelector((s) => s.game.save.player.energy);
  const happiness = useAppSelector((s) => s.game.save.player.happiness);
  const money = useAppSelector((s) => s.game.save.player.money);
  const location = useAppSelector((s) => s.game.save.currentLocation);
  const day = useAppSelector((s) => s.game.save.gameTime.day);
  const hour = useAppSelector((s) => s.game.save.gameTime.hour);
  const minute = useAppSelector((s) => s.game.save.gameTime.minute);
  const period = useAppSelector((s) => s.game.save.gameTime.period);

  const prompt = useAppSelector((s) => s.ui.prompt);
  const activeModal = useAppSelector((s) => s.ui.activeModal);
  const dialogue = useAppSelector((s) => s.ui.dialogue);
  const inspectMessage = useAppSelector((s) => s.ui.inspectMessage);
  const toasts = useAppSelector((s) => s.ui.toasts);

  const timeStr = formatTime({ hour, minute });
  const canGoHome = hour >= 16 && day < 7;

  return (
    <>
      {/* Top HUD Bar */}
      <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex items-start justify-between gap-4">
        {/* Top-left: Day, Time, Period, Location */}
        <div className="flex flex-col gap-1.5">
          <div
            data-testid="hud-clock"
            className="flex items-center gap-2.5 rounded-[10px] bg-navy px-4 py-2 text-cream shadow-md"
          >
            <span className="text-base text-gold" aria-hidden="true">
              {hour >= 18 ? '☾' : '☀'}
            </span>
            <span className="text-sm font-bold tracking-wide sm:text-base">
              DAY {day} &nbsp; {timeStr}
            </span>
            <span className="rounded-md bg-navy-dark px-2 py-0.5 text-xs font-bold text-sakura">
              {getPeriodLabel(period)}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              data-testid="hud-location"
              className="rounded-[10px] bg-navy/92 px-3 py-1 text-xs font-bold text-cream shadow-sm"
            >
              {LOCATION_LABELS[location]}
            </span>
            <span className="rounded-[10px] bg-navy/92 px-3 py-1 text-xs font-medium text-cream/90 shadow-sm">
              {playerName} · ¥{money}
            </span>
          </div>
        </div>

        {/* Top-right: Energy & Happiness panel + Quick Menu buttons */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <div
            data-testid="hud-stats"
            className="rounded-[10px] border-2 border-gold bg-navy px-4 py-2 text-cream shadow-md"
          >
            <div className="flex items-center justify-between gap-4 text-xs font-bold tracking-wide">
              <span>⚡ ENERGY: {energy}</span>
              <span className="text-sakura">♥ {happiness}</span>
            </div>
            <div className="mt-1 h-2.5 w-44 overflow-hidden rounded-full bg-navy-dark">
              <div
                className="h-full rounded-full bg-leaf transition-all duration-300"
                style={{ width: `${energy}%` }}
              />
            </div>
            <div className="mt-1.5 h-2 w-44 overflow-hidden rounded-full bg-navy-dark">
              <div
                className="h-full rounded-full bg-sakura transition-all duration-300"
                style={{ width: `${happiness}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-1.5">
            {canGoHome && onGoEvening && !dialogue && !activeModal && (
              <button
                type="button"
                onClick={onGoEvening}
                className="cursor-pointer rounded-[10px] border border-gold bg-navy px-2.5 py-1.5 text-xs font-bold text-gold hover:bg-navy-dark"
              >
                Go Home
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenModal('inventory')}
              className="cursor-pointer rounded-[10px] bg-navy/95 px-2.5 py-1.5 text-xs font-bold text-cream hover:bg-navy-dark"
            >
              Bag (I)
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('relationships')}
              className="cursor-pointer rounded-[10px] bg-navy/95 px-2.5 py-1.5 text-xs font-bold text-cream hover:bg-navy-dark"
            >
              Friends
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('map')}
              className="cursor-pointer rounded-[10px] bg-navy/95 px-2.5 py-1.5 text-xs font-bold text-cream hover:bg-navy-dark"
            >
              Map
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('pause')}
              className="cursor-pointer rounded-[10px] border border-sakura/70 bg-navy px-2.5 py-1.5 text-xs font-bold text-cream hover:bg-navy-dark"
            >
              Menu (ESC)
            </button>
          </div>
        </div>
      </div>

      {/* Notifications / Toasts */}
      {toasts.length > 0 && (
        <div
          data-testid="hud-toasts"
          className="pointer-events-none absolute top-36 right-4 z-30 flex flex-col items-end gap-2"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`rounded-[10px] border-2 px-3.5 py-2 text-xs font-bold shadow-lg ${
                t.tone === 'positive'
                  ? 'border-leaf bg-navy text-cream'
                  : t.tone === 'warning'
                    ? 'border-gold bg-navy text-gold'
                    : 'border-sakura bg-navy text-cream'
              }`}
            >
              {t.text}
            </div>
          ))}
        </div>
      )}

      {/* Bottom-center Interaction Prompt */}
      {prompt && !activeModal && !inspectMessage && !dialogue && (
        <div className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex justify-center">
          <div
            data-testid="interaction-prompt"
            className="flex items-center gap-2 rounded-full bg-navy/90 px-5 py-2.5 text-sm font-bold text-cream shadow-lg"
          >
            <span>Press</span>
            <kbd className="rounded bg-cream px-1.5 py-0.5 text-xs font-black text-navy">E</kbd>
            <span>to {prompt.label}</span>
          </div>
        </div>
      )}
    </>
  );
}
