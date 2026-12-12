'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import charactersData from '@/data/characters.json';
import {
  formatDialogueText,
  getDialogueScript,
  getVisibleChoices,
} from '@/game/systems/DialogueSystem';
import { useAppSelector } from '@/store/hooks';
import type { ExpressionId, NpcId } from '@/types/game';

interface DialogueBoxProps {
  onSelectChoice: (choiceIndex: number) => void;
  onAdvance: () => void;
  onGiveGift?: (npcId: NpcId) => void;
}

const CHAR_MAP = new Map(charactersData.main.map((c) => [c.id, c]));
const MAIN_IDS = new Set<string>(['aiko', 'yuki', 'ren', 'kaito', 'sakura']);

const SPEED_MS: Record<'slow' | 'normal' | 'fast', number> = {
  slow: 34,
  normal: 18,
  fast: 6,
};

const EXPRESSION_BADGE: Record<ExpressionId, { symbol: string; bg: string; label: string } | null> = {
  neutral: null,
  happy: { symbol: '✦', bg: 'bg-gold text-navy', label: 'Happy' },
  surprised: { symbol: '!', bg: 'bg-sakura text-white', label: 'Surprised' },
  embarrassed: { symbol: '〃', bg: 'bg-sakura-deep text-white', label: 'Embarrassed' },
};

export function DialogueBox({ onSelectChoice, onAdvance, onGiveGift }: DialogueBoxProps) {
  const active = useAppSelector((s) => s.ui.dialogue);
  const save = useAppSelector((s) => s.game.save);
  const textSpeed = useAppSelector((s) => s.settings.textSpeed);

  const script = active ? getDialogueScript(active.dialogueId) : undefined;
  const node = active && script ? script.nodes[active.nodeId] : undefined;

  const fullText = useMemo(
    () => (node ? formatDialogueText(node.text, save) : ''),
    [node, save],
  );
  const choices = useMemo(
    () => (node ? getVisibleChoices(save, node) : []),
    [node, save],
  );

  const nodeKey = active ? `${active.dialogueId}:${active.nodeId}` : '';
  const [typedState, setTypedState] = useState<{ key: string; len: number }>({
    key: nodeKey,
    len: 0,
  });
  const shownLen = typedState.key === nodeKey ? typedState.len : 0;

  useEffect(() => {
    if (!fullText || shownLen >= fullText.length) return;
    const timer = window.setTimeout(() => {
      setTypedState({ key: nodeKey, len: Math.min(fullText.length, shownLen + 1) });
    }, SPEED_MS[textSpeed]);
    return () => window.clearTimeout(timer);
  }, [fullText, nodeKey, shownLen, textSpeed]);

  const isTyping = shownLen < fullText.length;

  const handlePrimaryAction = useCallback(() => {
    if (!node) return;
    if (isTyping) {
      setTypedState({ key: nodeKey, len: fullText.length });
      return;
    }
    if (choices.length === 0) {
      onAdvance();
    }
  }, [choices.length, fullText.length, isTyping, node, nodeKey, onAdvance]);

  useEffect(() => {
    if (!active || !node) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'e' || e.key === 'E' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handlePrimaryAction();
        return;
      }
      if (!isTyping && choices.length > 0) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < choices.length) {
          e.preventDefault();
          onSelectChoice(idx);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active, choices.length, handlePrimaryAction, isTyping, node, onSelectChoice]);

  if (!active || !node) return null;

  const isMainSpeaker = MAIN_IDS.has(node.speaker);
  const charMeta = isMainSpeaker ? CHAR_MAP.get(node.speaker) : undefined;
  const expression: ExpressionId = node.expression ?? 'neutral';
  const portraitSrc = charMeta ? `${charMeta.portraitBase}/${expression}.png` : null;
  const speakerLabel =
    node.speakerName ??
    (node.speaker === 'player'
      ? save.player.name
      : charMeta?.shortName ?? (node.speaker === 'narrator' ? 'Narration' : node.speaker));

  const badge = isMainSpeaker && node.speaker !== 'aiko' ? EXPRESSION_BADGE[expression] : null;

  // Can give a Sakura Cookie Box gift?
  const targetMainNpcId =
    active.npcId && MAIN_IDS.has(active.npcId) ? (active.npcId as NpcId) : null;
  const targetNpcState = targetMainNpcId
    ? save.npcs.find((n) => n.id === targetMainNpcId)
    : undefined;
  const hasGift = save.inventory.some((i) => i.id === 'gift_cookies' && i.quantity > 0);
  const canGift = Boolean(
    onGiveGift && targetMainNpcId && targetNpcState && !targetNpcState.giftedToday && hasGift,
  );

  return (
    <div
      data-testid="dialogue-overlay"
      className="pointer-events-auto fixed inset-0 z-20 flex flex-col justify-end bg-navy/35 px-4 pb-5 sm:px-8"
    >
      <div className="relative mx-auto w-full max-w-5xl">
        {/* Anime portrait standing above left side of dialogue box */}
        {portraitSrc && (
          <div className="pointer-events-none absolute -top-72 left-2 z-10 h-72 w-56 sm:-top-88 sm:left-6 sm:h-88 sm:w-68">
            <img
              src={portraitSrc}
              alt={`${speakerLabel} (${expression})`}
              className={`h-full w-full object-contain object-bottom drop-shadow-[0_6px_14px_rgba(27,34,54,0.45)] transition-transform duration-200 ${
                expression === 'surprised'
                  ? '-translate-y-1.5 scale-[1.02]'
                  : expression === 'happy'
                    ? '-translate-y-0.5'
                    : ''
              }`}
            />
            {badge && (
              <span
                className={`absolute top-6 right-6 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-sm font-black shadow-md ${badge.bg}`}
                aria-label={badge.label}
              >
                {badge.symbol}
              </span>
            )}
          </div>
        )}

        {/* Choice buttons stacked above the right side of the dialogue box */}
        {!isTyping && choices.length > 0 && (
          <div
            data-testid="dialogue-choices"
            className="mb-3 ml-auto flex w-full max-w-md flex-col gap-2 sm:mr-2"
          >
            {choices.map((ch, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onSelectChoice(idx)}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl border-2 border-sakura bg-cream px-4 py-2.5 text-left text-sm font-bold text-navy shadow-md transition hover:-translate-x-1 hover:bg-blush focus:outline-none focus:ring-2 focus:ring-gold"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-navy text-xs font-bold text-cream">
                  {idx + 1}
                </span>
                <span>{formatDialogueText(ch.text, save)}</span>
              </button>
            ))}
          </div>
        )}

        {/* Flat navy dialogue panel with sakura-pink border and name tag */}
        <div
          onClick={handlePrimaryAction}
          className="relative z-20 min-h-[126px] cursor-pointer rounded-2xl border-2 border-sakura bg-navy px-6 py-5 text-cream shadow-2xl"
        >
          {/* Speaker name tag pill */}
          <div className="absolute -top-4 left-6 flex items-center gap-2">
            <span
              data-testid="dialogue-speaker"
              className="rounded-[10px] bg-sakura px-4 py-1 text-sm font-bold text-navy shadow-sm"
            >
              {speakerLabel}
            </span>
            {canGift && targetMainNpcId && onGiveGift && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onGiveGift(targetMainNpcId);
                }}
                className="cursor-pointer rounded-[10px] border border-gold bg-navy-dark px-3 py-1 text-xs font-bold text-gold hover:bg-gold hover:text-navy"
              >
                🎁 Give Sakura Cookies (+8)
              </button>
            )}
          </div>

          <p
            data-testid="dialogue-text"
            className="mt-1 pr-6 text-base leading-relaxed font-medium text-cream sm:text-lg"
          >
            {fullText.slice(0, shownLen)}
          </p>

          {choices.length === 0 && (
            <div className="mt-2 flex items-center justify-end gap-2 text-xs font-bold text-sakura">
              <span>{isTyping ? 'Click or Press E to skip' : 'Press E / Click to continue'}</span>
              <span className={isTyping ? '' : 'animate-bounce'}>▼</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
