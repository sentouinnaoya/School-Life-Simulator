'use client';

import { useState } from 'react';
import { getItemDef } from '@/game/systems/InventorySystem';
import { useAppSelector } from '@/store/hooks';

interface InventoryPanelProps {
  onUseItem: (itemId: string) => void;
  onClose: () => void;
}

const SLOTS = 12;

export function InventoryPanel({ onUseItem, onClose }: InventoryPanelProps) {
  const inventory = useAppSelector((s) => s.game.save.inventory);
  const money = useAppSelector((s) => s.game.save.player.money);
  const [selectedId, setSelectedId] = useState<string | null>(inventory[0]?.id ?? null);

  const selectedOwned = inventory.find((i) => i.id === selectedId) ?? inventory[0] ?? null;
  const selectedDef = selectedOwned ? getItemDef(selectedOwned.id) : undefined;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-navy/65 p-4">
      <div
        data-testid="inventory-panel"
        className="w-full max-w-2xl rounded-2xl border-2 border-sakura bg-blush p-6 text-navy shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <span className="rounded-md bg-navy px-2.5 py-0.5 text-xs font-bold text-cream">
              SCHOOL BAG
            </span>
            <h2 className="mt-1 text-xl font-bold">Inventory</h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-lg border border-gold bg-navy px-3 py-1 text-sm font-bold text-gold">
              ¥{money}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg px-2.5 py-1 text-sm font-bold text-navy/70 hover:bg-sakura/20"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
          {/* 4x3 Grid */}
          <div className="grid grid-cols-4 gap-2 sm:col-span-7">
            {Array.from({ length: SLOTS }).map((_, idx) => {
              const item = inventory[idx];
              const def = item ? getItemDef(item.id) : undefined;
              const isSelected = Boolean(item && selectedOwned?.id === item.id);

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={!item}
                  onClick={() => item && setSelectedId(item.id)}
                  className={`relative flex aspect-square flex-col items-center justify-center rounded-xl border-2 p-2 transition ${
                    item
                      ? isSelected
                        ? 'cursor-pointer border-navy bg-white ring-2 ring-sakura'
                        : 'cursor-pointer border-sakura/70 bg-white hover:bg-cream'
                      : 'border-sakura/30 bg-white/40'
                  }`}
                >
                  {item && def && (
                    <>
                      <img
                        src={def.icon}
                        alt={item.name}
                        className="h-9 w-9"
                        style={{ imageRendering: 'pixelated' }}
                      />
                      <span className="absolute right-1.5 bottom-1 rounded bg-navy px-1.5 text-[10px] font-bold text-cream">
                        x{item.quantity}
                      </span>
                    </>
                  )}
                </button>
              );
            })}
          </div>

          {/* Item details pane */}
          <div className="flex flex-col justify-between rounded-xl border-2 border-sakura/70 bg-white p-4 sm:col-span-5">
            {selectedOwned && selectedDef ? (
              <>
                <div>
                  <div className="flex items-center gap-3">
                    <img
                      src={selectedDef.icon}
                      alt={selectedOwned.name}
                      className="h-11 w-11 rounded-lg bg-blush p-1"
                      style={{ imageRendering: 'pixelated' }}
                    />
                    <div>
                      <h3 className="font-bold text-navy">{selectedOwned.name}</h3>
                      <span className="inline-block rounded bg-blush px-2 py-0.5 text-[10px] font-bold uppercase text-sakura-deep">
                        {selectedOwned.type} · Qty {selectedOwned.quantity}
                      </span>
                    </div>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-navy/85">
                    {selectedOwned.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onUseItem(selectedOwned.id)}
                  className="mt-4 w-full cursor-pointer rounded-[10px] bg-navy py-2.5 text-xs font-bold text-cream hover:bg-navy-dark"
                >
                  {selectedOwned.type === 'food' ? 'Eat / Use Item' : 'Inspect Usage'}
                </button>
              </>
            ) : (
              <p className="my-auto text-center text-xs text-navy/65">
                Your school bag is empty. Visit the Cafeteria counter or vending machines to buy snacks and gifts!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
