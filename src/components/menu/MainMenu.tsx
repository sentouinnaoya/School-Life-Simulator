'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DEFAULT_APPEARANCE } from '@/constants/game';
import { useAppDispatch } from '@/store/hooks';
import { startNewGame } from '@/store/gameSlice';
import { setSettings } from '@/store/settingsSlice';
import { loadSettings } from '@/services/settings/SettingsService';
import { hasAnyValidSave } from '@/services/save/SaveService';
import { SettingsModal } from '@/components/settings/SettingsModal';
import type { HairColorId, HairStyleId, PlayerAppearance, UniformId } from '@/types/game';

const HAIR_STYLES: Array<{ id: HairStyleId; label: string }> = [
  { id: 'short', label: 'Short Neat' },
  { id: 'parted', label: 'Side Part' },
  { id: 'wavy', label: 'Soft Wavy' },
];

const HAIR_COLORS: Array<{ id: HairColorId; label: string; swatch: string }> = [
  { id: 'dark', label: 'Midnight', swatch: '#2A2735' },
  { id: 'brown', label: 'Chestnut', swatch: '#7A4E2D' },
  { id: 'auburn', label: 'Auburn', swatch: '#9E4B3B' },
  { id: 'navy', label: 'Indigo', swatch: '#2D3E66' },
];

const UNIFORMS: Array<{ id: UniformId; label: string }> = [
  { id: 'blazer', label: 'Navy Blazer' },
  { id: 'vest', label: 'Cream Vest' },
];

const PETALS = [
  { left: '8%', dur: '11s', delay: '0s', size: 12 },
  { left: '22%', dur: '14s', delay: '2s', size: 10 },
  { left: '38%', dur: '12s', delay: '5s', size: 14 },
  { left: '54%', dur: '15s', delay: '1s', size: 11 },
  { left: '70%', dur: '10s', delay: '4s', size: 13 },
  { left: '86%', dur: '13s', delay: '3s', size: 10 },
];

export function MainMenu() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [panel, setPanel] = useState<'none' | 'new' | 'settings' | 'credits'>('none');
  const [name, setName] = useState('Haruki');
  const [appearance, setAppearance] = useState<PlayerAppearance>({ ...DEFAULT_APPEARANCE });
  const [hasSave, setHasSave] = useState(false);

  useEffect(() => {
    dispatch(setSettings(loadSettings()));
    hasAnyValidSave().then((found) => setHasSave(found));
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, [dispatch]);

  const handleStartNewGame = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(startNewGame({ name, appearance }));
    router.push('/game');
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#DCEEFB] via-[#FCE7EA] to-[#FDF1EE] px-4 py-8">
      {/* Scenic Sakura Academy SVG Illustration Backdrop */}
      <svg
        className="pointer-events-none absolute inset-x-0 bottom-0 h-72 w-full opacity-90"
        viewBox="0 0 1200 280"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
      >
        <rect x="0" y="220" width="1200" height="60" fill="#7AB364" />
        <polygon points="520,280 680,280 645,195 555,195" fill="#E6DAC5" />
        {/* School Building */}
        <rect x="330" y="95" width="540" height="125" rx="4" fill="#F3E6D3" stroke="#C48A6A" strokeWidth="3" />
        <rect x="320" y="85" width="560" height="16" fill="#2B3652" />
        <rect x="560" y="65" width="80" height="28" rx="4" fill="#F3E6D3" stroke="#2B3652" strokeWidth="3" />
        <circle cx="600" cy="79" r="9" fill="#FFFFFF" stroke="#2B3652" strokeWidth="2.5" />
        {[365, 425, 485, 675, 735, 795].map((wx) => (
          <g key={wx}>
            <rect x={wx} y="116" width="38" height="32" fill="#A8D4EC" stroke="#FFFFFF" strokeWidth="3" />
            <rect x={wx} y="162" width="38" height="32" fill="#A8D4EC" stroke="#FFFFFF" strokeWidth="3" />
          </g>
        ))}
        <rect x="565" y="162" width="70" height="58" fill="#8B5E39" />
        <rect x="573" y="170" width="24" height="28" fill="#BFE0F0" />
        <rect x="603" y="170" width="24" height="28" fill="#BFE0F0" />
        {/* Blooming Cherry Blossom Trees */}
        <g>
          <rect x="135" y="165" width="22" height="75" fill="#7D5435" />
          <circle cx="146" cy="135" r="58" fill="#EE8FA3" />
          <circle cx="106" cy="148" r="42" fill="#F6B5C4" />
          <circle cx="186" cy="145" r="44" fill="#FAD0DA" />
        </g>
        <g>
          <rect x="1030" y="160" width="24" height="80" fill="#7D5435" />
          <circle cx="1042" cy="128" r="62" fill="#EE8FA3" />
          <circle cx="998" cy="145" r="45" fill="#F6B5C4" />
          <circle cx="1084" cy="142" r="46" fill="#FAD0DA" />
        </g>
        <g>
          <rect x="275" y="190" width="16" height="45" fill="#7D5435" />
          <circle cx="283" cy="175" r="36" fill="#F6B5C4" />
        </g>
        <g>
          <rect x="910" y="190" width="16" height="45" fill="#7D5435" />
          <circle cx="918" cy="175" r="36" fill="#F6B5C4" />
        </g>
      </svg>

      {/* Decorative sakura petals */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {PETALS.map((p, i) => (
          <span
            key={i}
            className="sakura-petal absolute -top-6 rounded-full bg-sakura/70"
            style={{
              left: p.left,
              width: p.size,
              height: p.size * 0.72,
              animationDuration: p.dur,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>

      {/* Main Card */}
      <div className="relative z-10 w-full max-w-xl rounded-3xl border-2 border-sakura bg-blush/95 p-8 shadow-lg">
        <div className="mb-6 text-center">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-navy px-4 py-1 text-xs font-bold tracking-wider text-cream">
            <span>✿</span>
            <span>SAKURA ACADEMY · さくら学園</span>
            <span>✿</span>
          </div>
          <h1
            className="text-5xl text-navy"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            School Life Simulator
          </h1>
          <p
            className="mt-1 border-b-2 border-sakura/60 pb-2 text-2xl text-sakura-deep"
            style={{ fontFamily: 'var(--font-hand)' }}
          >
            Explore · Interact · Make Memories
          </p>
        </div>

        <nav className="mx-auto flex max-w-xs flex-col gap-3" aria-label="Main Menu">
          <button
            type="button"
            onClick={() => setPanel('new')}
            className="cursor-pointer rounded-[12px] bg-navy px-6 py-3.5 text-lg font-bold text-cream transition hover:bg-navy-dark"
          >
            New Game
          </button>

          <button
            type="button"
            disabled={!hasSave}
            onClick={() => router.push('/game?continue=1')}
            className="cursor-pointer rounded-[12px] border-2 border-sakura bg-white px-6 py-3 text-base font-bold text-navy transition hover:bg-blush disabled:cursor-not-allowed disabled:opacity-45"
          >
            Continue
          </button>

          <button
            type="button"
            onClick={() => setPanel('settings')}
            className="cursor-pointer rounded-[12px] border-2 border-sakura bg-white px-6 py-3 text-base font-bold text-navy transition hover:bg-blush"
          >
            Settings
          </button>

          <button
            type="button"
            onClick={() => setPanel('credits')}
            className="cursor-pointer rounded-[12px] border-2 border-sakura bg-white px-6 py-3 text-base font-bold text-navy transition hover:bg-blush"
          >
            Credits
          </button>
        </nav>

        <p className="mt-6 text-center text-xs text-navy/70">
          Offline Single-Player · WASD / Arrows to Move · E to Interact · I Inventory · ESC Menu
        </p>
      </div>

      {/* Character Creation Modal */}
      {panel === 'new' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-navy/60 p-4">
          <form
            onSubmit={handleStartNewGame}
            className="w-full max-w-md rounded-2xl border-2 border-sakura bg-blush p-6 text-navy shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">New Student Registration</h2>
              <button
                type="button"
                onClick={() => setPanel('none')}
                className="cursor-pointer rounded-lg px-2 py-1 text-sm font-bold text-navy/70 hover:bg-sakura/20"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="player-name" className="mb-1 block text-sm font-bold">
                  Student Name
                </label>
                <input
                  id="player-name"
                  type="text"
                  maxLength={16}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-[10px] border-2 border-sakura bg-white px-3 py-2 font-medium text-navy focus:border-navy focus:outline-none"
                />
              </div>

              <div>
                <span className="mb-1 block text-sm font-bold">Hairstyle</span>
                <div className="grid grid-cols-3 gap-2">
                  {HAIR_STYLES.map((style) => (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() =>
                        setAppearance((a) => ({
                          ...a,
                          hairStyle: style.id,
                          portraitId:
                            style.id === 'short'
                              ? 'haruki_a'
                              : style.id === 'parted'
                                ? 'haruki_b'
                                : 'haruki_c',
                        }))
                      }
                      className={`cursor-pointer rounded-[10px] border-2 py-1.5 text-xs font-bold ${
                        appearance.hairStyle === style.id
                          ? 'border-navy bg-navy text-cream'
                          : 'border-sakura bg-white text-navy'
                      }`}
                    >
                      {style.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-1 block text-sm font-bold">Hair Color</span>
                <div className="grid grid-cols-4 gap-2">
                  {HAIR_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setAppearance((a) => ({ ...a, hairColor: c.id }))}
                      className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border-2 py-1.5 text-xs font-bold ${
                        appearance.hairColor === c.id
                          ? 'border-navy bg-navy text-cream'
                          : 'border-sakura bg-white text-navy'
                      }`}
                    >
                      <span
                        className="inline-block h-3 w-3 rounded-full border border-white/60"
                        style={{ backgroundColor: c.swatch }}
                      />
                      <span>{c.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-1 block text-sm font-bold">Uniform</span>
                <div className="grid grid-cols-2 gap-2">
                  {UNIFORMS.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setAppearance((a) => ({ ...a, uniform: u.id }))}
                      className={`cursor-pointer rounded-[10px] border-2 py-1.5 text-xs font-bold ${
                        appearance.uniform === u.id
                          ? 'border-navy bg-navy text-cream'
                          : 'border-sakura bg-white text-navy'
                      }`}
                    >
                      {u.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex gap-2">
              <button
                type="button"
                onClick={() => setPanel('none')}
                className="flex-1 cursor-pointer rounded-[10px] border-2 border-sakura bg-white py-2.5 font-bold text-navy"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 cursor-pointer rounded-[10px] bg-navy py-2.5 font-bold text-cream hover:bg-navy-dark"
              >
                Start First Day
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Settings Modal */}
      {panel === 'settings' && <SettingsModal onClose={() => setPanel('none')} />}

      {/* Credits Modal */}
      {panel === 'credits' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-navy/60 p-4">
          <div className="w-full max-w-md rounded-2xl border-2 border-sakura bg-blush p-6 text-navy shadow-2xl">
            <h2 className="mb-3 text-xl font-bold">Credits</h2>
            <p className="text-sm leading-relaxed">
              <strong>School Life Simulator</strong> is an original, offline 2D anime school-life
              RPG set at Sakura Academy.
            </p>
            <ul className="mt-3 space-y-1.5 text-xs text-navy/85">
              <li>• Engine: Next.js, React, Redux Toolkit, Phaser 3</li>
              <li>• Art & Maps: Original procedural pixel art & original anime illustrations</li>
              <li>• Audio: Original Web Audio API procedural soundtrack & SFX</li>
              <li>• Fonts: M PLUS Rounded 1c, Kaushan Script, Caveat (SIL OFL)</li>
            </ul>
            <button
              type="button"
              onClick={() => setPanel('none')}
              className="mt-5 w-full cursor-pointer rounded-[10px] bg-navy py-2.5 font-bold text-cream"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
