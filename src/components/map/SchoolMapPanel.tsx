'use client';

import charactersData from '@/data/characters.json';
import { useAppSelector } from '@/store/hooks';
import type { LocationId } from '@/types/game';

const SHORT_NAMES = new Map(charactersData.main.map((c) => [c.id, c.shortName]));

interface SchoolMapPanelProps {
  onClose: () => void;
}

const ROOMS: Array<{
  id: LocationId;
  name: string;
  desc: string;
  gridClass: string;
  bg: string;
}> = [
  {
    id: 'rooftop',
    name: 'Rooftop',
    desc: 'Relax on benches, breeze & talks',
    gridClass: 'col-start-2 col-span-1 row-start-1',
    bg: 'bg-[#DCEBF5]',
  },
  {
    id: 'library',
    name: 'Library',
    desc: 'Study desks & bookshelves',
    gridClass: 'col-start-1 col-span-1 row-start-2',
    bg: 'bg-[#F3DFDA]',
  },
  {
    id: 'hallway',
    name: 'Hallway',
    desc: 'Central hub, lockers & stairs',
    gridClass: 'col-start-2 col-span-1 row-start-2',
    bg: 'bg-stone',
  },
  {
    id: 'classroom',
    name: 'Classroom 2-A',
    desc: 'Classes, assignments & festival prep',
    gridClass: 'col-start-3 col-span-1 row-start-2',
    bg: 'bg-[#EAD2B0]',
  },
  {
    id: 'cafeteria',
    name: 'Cafeteria',
    desc: 'Lunch, food counter & gifts',
    gridClass: 'col-start-1 col-span-1 row-start-3',
    bg: 'bg-[#F8EFE2]',
  },
  {
    id: 'entrance',
    name: 'Entrance & Track',
    desc: 'School gate, blossoms & sports track',
    gridClass: 'col-start-2 col-span-2 row-start-3',
    bg: 'bg-[#D7EBC9]',
  },
];

export function SchoolMapPanel({ onClose }: SchoolMapPanelProps) {
  const currentLocation = useAppSelector((s) => s.game.save.currentLocation);
  const npcs = useAppSelector((s) => s.game.save.npcs);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-navy/65 p-4">
      <div
        data-testid="map-panel"
        className="w-full max-w-2xl rounded-2xl border-2 border-sakura bg-blush p-6 text-navy shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <span className="rounded-md bg-navy px-2.5 py-0.5 text-xs font-bold text-cream">
              CAMPUS DIRECTORY
            </span>
            <h2 className="mt-1 text-xl font-bold">Sakura Academy Map</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg px-2.5 py-1 text-sm font-bold text-navy/70 hover:bg-sakura/20"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-3 grid-rows-3 gap-3 rounded-2xl border-2 border-sakura/60 bg-[#E6F2DC] p-4">
          {ROOMS.map((room) => {
            const isHere = room.id === currentLocation;
            const hereNpcs = npcs.filter((n) => n.currentLocation === room.id);

            return (
              <div
                key={room.id}
                className={`${room.gridClass} ${room.bg} flex flex-col justify-between rounded-xl border-2 p-3 transition ${
                  isHere ? 'border-navy ring-2 ring-sakura' : 'border-navy/25'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="rounded-md bg-navy px-2 py-0.5 text-xs font-bold text-cream">
                      {room.name}
                    </span>
                    {isHere && (
                      <span className="rounded-full bg-sakura px-2 py-0.5 text-[10px] font-black text-navy">
                        YOU
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-[11px] text-navy/80">{room.desc}</p>
                </div>

                {hereNpcs.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {hereNpcs.map((n) => (
                      <span
                        key={n.id}
                        className="rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-navy shadow-xs"
                      >
                        {SHORT_NAMES.get(n.id) ?? n.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
