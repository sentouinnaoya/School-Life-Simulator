'use client';

import Link from 'next/link';
import charactersData from '@/data/characters.json';
import { getAcademicTier } from '@/game/systems/AcademicSystem';
import {
  getChosenFestivalPartner,
  getEndingDefinition,
} from '@/game/systems/EndingSystem';
import { getFriendshipTier } from '@/game/systems/FriendshipSystem';
import { useAppSelector } from '@/store/hooks';
import type { EndingId } from '@/types/game';

interface EndingScreenProps {
  endingId: EndingId;
  onPlayAgain: () => void;
}

export function EndingScreen({ endingId, onPlayAgain }: EndingScreenProps) {
  const save = useAppSelector((s) => s.game.save);
  const def = getEndingDefinition(endingId);
  const partnerId = getChosenFestivalPartner(save);
  const partnerChar = partnerId
    ? charactersData.main.find((c) => c.id === partnerId)
    : undefined;
  const academic = getAcademicTier(save.player.knowledge);

  const epilogueText = def.epilogue
    .replaceAll('{player}', save.player.name)
    .replaceAll('{partner}', partnerChar?.name ?? 'your closest friend');

  return (
    <div
      data-testid="ending-screen"
      className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-navy-dark/95 p-4"
    >
      <div className="my-auto w-full max-w-3xl overflow-hidden rounded-3xl border-2 border-sakura bg-blush text-navy shadow-2xl">
        {/* Sunset Sakura Academy Banner */}
        <div className="relative flex h-56 items-end overflow-hidden bg-gradient-to-b from-[#3A4A7A] via-[#C87D8F] to-[#F7C5A8] px-6 pb-5">
          {/* Decorative SVG blossoms & academy silhouette */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
            viewBox="0 0 800 220"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <circle cx="640" cy="65" r="46" fill="#FFF1B8" />
            <rect x="110" y="120" width="260" height="100" fill="#2B3652" />
            <rect x="130" y="138" width="26" height="26" fill="#FDE6B6" />
            <rect x="170" y="138" width="26" height="26" fill="#FDE6B6" />
            <rect x="210" y="138" width="26" height="26" fill="#FDE6B6" />
            <rect x="250" y="138" width="26" height="26" fill="#FDE6B6" />
            <rect x="290" y="138" width="26" height="26" fill="#FDE6B6" />
            <circle cx="95" cy="120" r="55" fill="#F6B2C3" />
            <circle cx="430" cy="130" r="60" fill="#F6B2C3" />
            <circle cx="715" cy="125" r="65" fill="#F6B2C3" />
          </svg>

          <div className="relative z-10 max-w-lg">
            <span className="inline-block rounded-full bg-navy px-3 py-1 text-xs font-bold text-gold">
              {def.badge}
            </span>
            <h1
              className="mt-2 text-3xl text-cream drop-shadow sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {def.title}
            </h1>
            <p className="text-sm font-medium text-cream/95">{def.subtitle}</p>
          </div>

          {partnerChar && (
            <img
              src={`${partnerChar.portraitBase}/happy.png`}
              alt={partnerChar.name}
              className="pointer-events-none absolute right-4 bottom-0 z-10 h-52 w-40 object-contain object-bottom drop-shadow-lg"
            />
          )}
        </div>

        {/* Epilogue & Week Summary */}
        <div className="p-6 sm:p-8">
          <p className="text-base leading-relaxed font-medium text-navy">{epilogueText}</p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-sakura bg-white p-3 text-center">
              <div className="text-[11px] font-bold text-navy/70">ACADEMICS</div>
              <div className="mt-0.5 text-lg font-bold text-navy">{academic.label}</div>
              <div className="text-xs text-sakura-deep">Knowledge {save.player.knowledge}</div>
            </div>
            <div className="rounded-xl border border-sakura bg-white p-3 text-center">
              <div className="text-[11px] font-bold text-navy/70">REPUTATION</div>
              <div className="mt-0.5 text-lg font-bold text-navy">{save.player.reputation}</div>
              <div className="text-xs text-sakura-deep">
                {save.counters.festivalPrepCount} prep sessions
              </div>
            </div>
            <div className="rounded-xl border border-sakura bg-white p-3 text-center">
              <div className="text-[11px] font-bold text-navy/70">CLASSES</div>
              <div className="mt-0.5 text-lg font-bold text-navy">
                {save.counters.classesAttended}
              </div>
              <div className="text-xs text-sakura-deep">
                {save.counters.assignmentsCompleted} assignments
              </div>
            </div>
            <div className="rounded-xl border border-sakura bg-white p-3 text-center">
              <div className="text-[11px] font-bold text-navy/70">HAPPINESS</div>
              <div className="mt-0.5 text-lg font-bold text-navy">{save.player.happiness}</div>
              <div className="text-xs text-sakura-deep">
                {save.completedEvents.length} events seen
              </div>
            </div>
          </div>

          {/* Friendships recap */}
          <div className="mt-5 rounded-xl border border-sakura/70 bg-white p-4">
            <div className="mb-2 text-xs font-bold tracking-wide text-navy/70">
              FRIENDSHIPS FORMED AT SAKURA ACADEMY
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {save.npcs.map((n) => (
                <div key={n.id} className="rounded-lg bg-blush p-2 text-center">
                  <div className="text-xs font-bold text-navy">
                    {charactersData.main.find((c) => c.id === n.id)?.shortName ?? n.name}
                  </div>
                  <div className="text-sm font-black text-sakura-deep">{n.friendship}</div>
                  <div className="text-[10px] font-medium text-navy/75">
                    {getFriendshipTier(n.friendship).label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onPlayAgain}
              className="flex-1 cursor-pointer rounded-xl bg-navy py-3 text-sm font-bold text-cream hover:bg-navy-dark"
            >
              Play Another Week
            </button>
            <Link
              href="/"
              className="flex-1 rounded-xl border-2 border-sakura bg-white py-3 text-center text-sm font-bold text-navy hover:bg-blush"
            >
              Return to Main Menu
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
