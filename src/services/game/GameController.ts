import type { AppStore } from '@/store';
import { replaceGameState, setPlayerLocation, setPlayerPosition } from '@/store/gameSlice';
import {
  closeDialogue,
  dismissToast,
  openActivityMenu,
  openDialogue,
  openEnding,
  pushToast,
  setActiveModal,
  setInspectMessage,
  setPrompt,
  setWorldReady,
  updateDialogueNode,
} from '@/store/uiSlice';
import type { GameEventBridge } from '@/game/bridge/GameEventBridge';
import {
  dialogueDoneFlag,
  getDialogueScript,
  getVisibleChoices,
  selectDialogueForNpc,
} from '@/game/systems/DialogueSystem';
import { applyEffects } from '@/game/systems/effects';
import { resolveNpcPlacements } from '@/game/systems/ScheduleSystem';
import { accumulateWalkTime, advanceTime } from '@/game/systems/TimeSystem';
import type { AnyNpcId, GameSave, InteractionPrompt, NpcId } from '@/types/game';

let toastSeq = 1;

export class GameController {
  private readonly store: AppStore;
  private readonly bridge: GameEventBridge;
  private unsubs: Array<() => void> = [];
  private walkRemainderMs = 0;

  constructor(store: AppStore, bridge: GameEventBridge) {
    this.store = store;
    this.bridge = bridge;
  }

  attach(): void {
    this.unsubs = [
      this.bridge.on('world:ready', () => {
        this.store.dispatch(setWorldReady(true));
        this.syncNpcSchedules();
      }),
      this.bridge.on('location:entered', ({ locationId }) => {
        this.store.dispatch(setPlayerLocation({ location: locationId }));
        this.syncNpcSchedules();
      }),
      this.bridge.on('player:moved', ({ position }) => {
        this.store.dispatch(setPlayerPosition(position));
      }),
      this.bridge.on('player:walked', ({ ms }) => {
        this.handlePlayerWalked(ms);
      }),
      this.bridge.on('interaction:available', (prompt) => {
        this.store.dispatch(setPrompt(prompt));
      }),
      this.bridge.on('interaction:trigger', (prompt) => {
        this.handleInteract(prompt);
      }),
      this.bridge.on('ui:pause', () => {
        const ui = this.store.getState().ui;
        if (ui.dialogue || ui.activeModal === 'evening' || ui.activeModal === 'ending') return;
        if (ui.activeModal === 'pause') {
          this.closeModal();
        } else {
          this.openModal('pause');
        }
      }),
      this.bridge.on('ui:inventory', () => {
        const ui = this.store.getState().ui;
        if (ui.dialogue || ui.activeModal === 'evening' || ui.activeModal === 'ending') return;
        if (ui.activeModal === 'inventory') {
          this.closeModal();
        } else {
          this.openModal('inventory');
        }
      }),
    ];
  }

  detach(): void {
    for (const u of this.unsubs) u();
    this.unsubs = [];
  }

  getState(): GameSave {
    return this.store.getState().game.save;
  }

  syncNpcSchedules(): void {
    const state = this.getState();
    const placements = resolveNpcPlacements(state.gameTime);
    const updatedNpcs = state.npcs.map((n) => {
      const p = placements.find((pl) => pl.npcId === n.id);
      return p ? { ...n, currentLocation: p.location } : n;
    });
    this.store.dispatch(replaceGameState({ ...state, npcs: updatedNpcs }));
    this.bridge.emit('world:npcSchedule', { npcs: placements });
  }

  openModal(modal: NonNullable<ReturnType<AppStore['getState']>['ui']['activeModal']>): void {
    this.store.dispatch(setActiveModal(modal));
    this.bridge.emit('world:freeze');
    this.bridge.emit('sfx:play', { id: 'menu_confirm' });
  }

  closeModal(): void {
    this.store.dispatch(setActiveModal(null));
    this.store.dispatch(setInspectMessage(null));
    this.bridge.emit('world:unfreeze');
    this.bridge.emit('sfx:play', { id: 'menu_back' });
  }

  notify(text: string, tone: 'info' | 'positive' | 'warning' = 'info'): void {
    const id = `t_${toastSeq++}`;
    this.store.dispatch(pushToast({ id, text, tone }));
    this.bridge.emit('sfx:play', { id: 'notify' });
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        this.store.dispatch(dismissToast(id));
      }, 3600);
    }
  }

  handleInteract(prompt: InteractionPrompt): void {
    if (prompt.kind === 'npc' && prompt.targetId) {
      this.startNpcDialogue(prompt.targetId as AnyNpcId);
      return;
    }
    if (prompt.kind === 'inspect' && prompt.inspectText) {
      this.bridge.emit('world:freeze');
      this.store.dispatch(setInspectMessage(prompt.inspectText));
      return;
    }
    if (prompt.kind === 'activity' && prompt.activityIds?.length) {
      this.bridge.emit('world:freeze');
      this.store.dispatch(
        openActivityMenu({ title: prompt.label, activityIds: prompt.activityIds }),
      );
      return;
    }
    if (prompt.kind === 'shop') {
      this.openModal('shop');
      return;
    }
    if (prompt.kind === 'gate') {
      const { hour } = this.getState().gameTime;
      if (hour >= 16) {
        this.openModal('evening');
      } else {
        this.notify('Classes are still in session! You can head home after 16:00.', 'info');
      }
    }
  }

  startNpcDialogue(npcId: AnyNpcId): void {
    let state = this.getState();
    const isMain = state.npcs.some((n) => n.id === npcId);
    if (isMain && !state.metNpcs.includes(npcId as NpcId)) {
      state = { ...state, metNpcs: [...state.metNpcs, npcId as NpcId] };
      this.store.dispatch(replaceGameState(state));
    }

    const script = selectDialogueForNpc(state, npcId);
    if (!script) return;
    this.startDialogueById(script.id, npcId);
  }

  startDialogueById(dialogueId: string, npcId?: AnyNpcId, onCompleteEventId?: string): void {
    const script = getDialogueScript(dialogueId);
    if (!script) return;
    this.bridge.emit('world:freeze');
    this.store.dispatch(
      openDialogue({
        dialogueId: script.id,
        nodeId: script.start,
        npcId,
        onCompleteEventId,
      }),
    );
  }

  chooseDialogueOption(choiceIndex: number): void {
    const active = this.store.getState().ui.dialogue;
    if (!active) return;
    const script = getDialogueScript(active.dialogueId);
    const node = script?.nodes[active.nodeId];
    if (!script || !node) return;

    const visible = getVisibleChoices(this.getState(), node);
    const choice = visible[choiceIndex];
    if (!choice) return;

    this.bridge.emit('sfx:play', { id: 'menu_confirm' });
    this.commitEffects(choice.effects);

    if (choice.next && script.nodes[choice.next]) {
      this.store.dispatch(updateDialogueNode(choice.next));
    } else {
      this.finishDialogue();
    }
  }

  advanceDialogue(): void {
    const active = this.store.getState().ui.dialogue;
    if (!active) return;
    const script = getDialogueScript(active.dialogueId);
    const node = script?.nodes[active.nodeId];
    if (!script || !node) return;

    const triggerEnding = this.commitEffects(node.effects);
    if (triggerEnding) {
      this.store.dispatch(closeDialogue());
      this.store.dispatch(openEnding('balanced_school_life'));
      return;
    }

    if (!node.end && node.next && script.nodes[node.next]) {
      this.store.dispatch(updateDialogueNode(node.next));
    } else {
      this.finishDialogue();
    }
  }

  giveGiftToNpc(npcId: NpcId): void {
    const state = this.getState();
    const npc = state.npcs.find((n) => n.id === npcId);
    const hasGift = state.inventory.some((i) => i.id === 'gift_cookies' && i.quantity > 0);
    if (!npc || npc.giftedToday || !hasGift) return;

    const applied = applyEffects(state, [
      { type: 'takeItem', item: 'gift_cookies', qty: 1 },
      { type: 'friendship', npc: npcId, delta: 8 },
      { type: 'stat', stat: 'happiness', delta: 4 },
    ]);
    const npcs = applied.state.npcs.map((n) =>
      n.id === npcId ? { ...n, giftedToday: true } : n,
    );
    this.store.dispatch(replaceGameState({ ...applied.state, npcs }));
    applied.toasts.forEach((t) => this.notify(t.text, t.tone));
  }

  private finishDialogue(): void {
    const active = this.store.getState().ui.dialogue;
    if (!active) return;
    const script = getDialogueScript(active.dialogueId);

    let state = this.getState();
    if (script?.once) {
      state = {
        ...state,
        storyFlags: {
          ...state.storyFlags,
          [dialogueDoneFlag(script.id)]: true,
        },
      };
    }
    if (active.onCompleteEventId && !state.completedEvents.includes(active.onCompleteEventId)) {
      state = {
        ...state,
        completedEvents: [...state.completedEvents, active.onCompleteEventId],
      };
    }
    // Small 5-minute chat time cost for NPC conversations
    if (active.npcId && state.npcs.some((n) => n.id === active.npcId)) {
      state = {
        ...state,
        gameTime: advanceTime(state.gameTime, 5),
      };
    }
    this.store.dispatch(replaceGameState(state));
    this.store.dispatch(closeDialogue());
    this.bridge.emit('world:unfreeze');
    this.syncNpcSchedules();
  }

  private commitEffects(effects?: Parameters<typeof applyEffects>[1]): boolean {
    if (!effects || effects.length === 0) return false;
    const applied = applyEffects(this.getState(), effects);
    this.store.dispatch(replaceGameState(applied.state));
    for (const t of applied.toasts) {
      this.notify(t.text, t.tone);
    }
    return applied.startEnding;
  }

  private handlePlayerWalked(deltaMs: number): void {
    const res = accumulateWalkTime(this.walkRemainderMs, deltaMs);
    this.walkRemainderMs = res.nextRemainderMs;
    if (res.minutesToAdvance <= 0) return;

    const prev = this.getState();
    const nextTime = advanceTime(prev.gameTime, res.minutesToAdvance);
    this.store.dispatch(replaceGameState({ ...prev, gameTime: nextTime }));
    if (nextTime.period !== prev.gameTime.period) {
      this.syncNpcSchedules();
    }
  }
}
