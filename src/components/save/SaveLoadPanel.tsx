'use client';

import { useEffect, useState } from 'react';
import { LOCATION_LABELS } from '@/constants/game';
import { formatTime } from '@/game/systems/TimeSystem';
import {
  listSaveSlots,
  type SaveSlotId,
  type SaveSlotSummary,
} from '@/services/save/SaveService';

interface SaveLoadPanelProps {
  onSaveSlot: (slotId: SaveSlotId) => Promise<void>;
  onLoadSlot: (slotId: SaveSlotId) => Promise<void>;
  onClose: () => void;
}

const SLOT_LABELS: Record<SaveSlotId, string> = {
  auto: 'Autosave Checkpoint',
  slot1: 'Save Slot 1',
  slot2: 'Save Slot 2',
  slot3: 'Save Slot 3',
};

export function SaveLoadPanel({ onSaveSlot, onLoadSlot, onClose }: SaveLoadPanelProps) {
  const [slots, setSlots] = useState<SaveSlotSummary[]>([]);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const refresh = async () => {
    try {
      const list = await listSaveSlots();
      setSlots(list);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to read save slots.');
    }
  };

  useEffect(() => {
    let active = true;
    listSaveSlots()
      .then((list) => {
        if (active) setSlots(list);
      })
      .catch((err) => {
        if (active) setErrorMsg(err instanceof Error ? err.message : 'Unable to read saves.');
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (slotId: SaveSlotId) => {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await onSaveSlot(slotId);
      setStatusMsg(`Saved to ${SLOT_LABELS[slotId]}.`);
      await refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save.');
    } finally {
      setBusy(false);
    }
  };

  const handleLoad = async (slotId: SaveSlotId) => {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await onLoadSlot(slotId);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load save.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-navy/65 p-4">
      <div
        data-testid="save-load-panel"
        className="w-full max-w-lg rounded-2xl border-2 border-sakura bg-blush p-6 text-navy shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <span className="rounded-md bg-navy px-2.5 py-0.5 text-xs font-bold text-cream">
              OFFLINE STORAGE (INDEXEDDB)
            </span>
            <h2 className="mt-1 text-xl font-bold">Save &amp; Load Game</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg px-2.5 py-1 text-sm font-bold text-navy/70 hover:bg-sakura/20"
          >
            ✕
          </button>
        </div>

        {statusMsg && (
          <div className="mb-3 rounded-lg bg-leaf/20 px-3 py-2 text-xs font-bold text-slate">
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div className="mb-3 rounded-lg bg-sakura/30 px-3 py-2 text-xs font-bold text-navy">
            ⚠ {errorMsg}
          </div>
        )}

        <div className="space-y-2.5">
          {slots.map((slot) => (
            <div
              key={slot.slotId}
              className="flex items-center justify-between gap-3 rounded-xl border-2 border-sakura/70 bg-white p-3.5"
            >
              <div>
                <div className="text-sm font-bold text-navy">{SLOT_LABELS[slot.slotId]}</div>
                {slot.exists && !slot.corrupted && slot.day !== undefined ? (
                  <div className="mt-0.5 text-xs text-navy/80">
                    {slot.playerName} · Day {slot.day}{' '}
                    {formatTime({ hour: slot.hour ?? 7, minute: slot.minute ?? 0 })} ·{' '}
                    {slot.location ? LOCATION_LABELS[slot.location] : ''}
                  </div>
                ) : slot.corrupted ? (
                  <div className="mt-0.5 text-xs font-bold text-sakura-deep">
                    ⚠ {slot.errorMessage ?? 'Corrupted save file'}
                  </div>
                ) : (
                  <div className="mt-0.5 text-xs text-navy/55">Empty slot</div>
                )}
              </div>

              <div className="flex shrink-0 gap-1.5">
                {slot.slotId !== 'auto' && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleSave(slot.slotId)}
                    className="cursor-pointer rounded-lg bg-navy px-3 py-1.5 text-xs font-bold text-cream hover:bg-navy-dark disabled:opacity-45"
                  >
                    Save
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy || !slot.exists}
                  onClick={() => handleLoad(slot.slotId)}
                  className="cursor-pointer rounded-lg border border-sakura bg-blush px-3 py-1.5 text-xs font-bold text-navy hover:bg-sakura/30 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Load
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
