'use client';

import { getItemCatalog } from '@/game/systems/InventorySystem';
import { useAppSelector } from '@/store/hooks';

interface ShopPanelProps {
  onBuyItem: (itemId: string) => void;
  onClose: () => void;
}

export function ShopPanel({ onBuyItem, onClose }: ShopPanelProps) {
  const money = useAppSelector((s) => s.game.save.player.money);
  const inventory = useAppSelector((s) => s.game.save.inventory);
  const catalog = getItemCatalog();

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-navy/65 p-4">
      <div
        data-testid="shop-panel"
        className="w-full max-w-xl rounded-2xl border-2 border-sakura bg-blush p-6 text-navy shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <span className="rounded-md bg-navy px-2.5 py-0.5 text-xs font-bold text-cream">
              SCHOOL STORE
            </span>
            <h2 className="mt-1 text-xl font-bold">Cafeteria &amp; Vending Counter</h2>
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

        <div className="max-h-96 space-y-2.5 overflow-y-auto pr-1">
          {catalog.map((item) => {
            const ownedQty = inventory.find((i) => i.id === item.id)?.quantity ?? 0;
            const canAfford = money >= item.price;

            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border-2 border-sakura/70 bg-white p-3"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.icon}
                    alt={item.name}
                    className="h-10 w-10 shrink-0 rounded-lg bg-blush p-1"
                    style={{ imageRendering: 'pixelated' }}
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-navy">{item.name}</h3>
                      {ownedQty > 0 && (
                        <span className="rounded bg-blush px-1.5 py-0.5 text-[10px] font-bold text-navy">
                          Owned: {ownedQty}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-navy/75">{item.description}</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => onBuyItem(item.id)}
                  className="shrink-0 cursor-pointer rounded-[10px] bg-navy px-3.5 py-2 text-xs font-bold text-cream hover:bg-navy-dark disabled:cursor-not-allowed disabled:opacity-45"
                >
                  ¥{item.price}
                </button>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full cursor-pointer rounded-[10px] border-2 border-sakura bg-white py-2 text-sm font-bold text-navy hover:bg-blush"
        >
          Done Shopping
        </button>
      </div>
    </div>
  );
}
