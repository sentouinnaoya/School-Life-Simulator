import aikoDialogues from '@/data/dialogue/aiko.json';
import yukiDialogues from '@/data/dialogue/yuki.json';
import renDialogues from '@/data/dialogue/ren.json';
import kaitoDialogues from '@/data/dialogue/kaito.json';
import sakuraDialogues from '@/data/dialogue/sakura.json';
import eventDialogues from '@/data/dialogue/events.json';
import { evaluateAllConditions } from '@/game/systems/conditions';
import type {
  AnyNpcId,
  DialogueChoice,
  DialogueNode,
  DialogueScript,
  GameSave,
} from '@/types/game';

const ALL_DIALOGUES: DialogueScript[] = [
  ...(aikoDialogues as unknown as DialogueScript[]),
  ...(yukiDialogues as unknown as DialogueScript[]),
  ...(renDialogues as unknown as DialogueScript[]),
  ...(kaitoDialogues as unknown as DialogueScript[]),
  ...(sakuraDialogues as unknown as DialogueScript[]),
  ...(eventDialogues as unknown as DialogueScript[]),
];

const DIALOGUE_BY_ID = new Map<string, DialogueScript>(
  ALL_DIALOGUES.map((d) => [d.id, d]),
);

export function getAllDialogues(): DialogueScript[] {
  return ALL_DIALOGUES;
}

export function getDialogueScript(id: string): DialogueScript | undefined {
  return DIALOGUE_BY_ID.get(id);
}

export function dialogueDoneFlag(dialogueId: string): string {
  return `dlg:${dialogueId}`;
}

export function selectDialogueForNpc(
  state: GameSave,
  npcId: AnyNpcId,
): DialogueScript | null {
  const candidates = ALL_DIALOGUES.filter((d) => {
    if (d.npc !== npcId) return false;
    if (d.once && state.storyFlags[dialogueDoneFlag(d.id)]) return false;
    return evaluateAllConditions(state, d.conditions);
  });

  if (candidates.length === 0) return null;
  candidates.sort((a, b) => b.priority - a.priority);
  return candidates[0] ?? null;
}

export function getVisibleChoices(
  state: GameSave,
  node: DialogueNode,
): DialogueChoice[] {
  if (!node.choices || node.choices.length === 0) return [];
  return node.choices.filter((ch) => evaluateAllConditions(state, ch.conditions));
}

export function formatDialogueText(template: string, state: GameSave): string {
  return template.replaceAll('{player}', state.player.name);
}
