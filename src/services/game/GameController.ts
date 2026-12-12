import { DAILY_ALLOWANCE, MAX_DAYS } from '@/constants/game';
import type { AppStore } from '@/store';
import {
  loadSaveState,
  recordUnlockedEnding,
  replaceGameState,
  setPlayerLocation,
  setPlayerPosition,
  startNewGame,
} from '@/store/gameSlice';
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
import { performActivity } from '@/game/systems/ActivitySystem';
import {
  dialogueDoneFlag,
  getDialogueScript,
  getVisibleChoices,
  selectDialogueForNpc,
} from '@/game/systems/DialogueSystem';
import { applyEffects } from '@/game/systems/effects';
import { computeEnding } from '@/game/systems/EndingSystem';
import { findTriggeredEvents, type EventTriggerContext } from '@/game/systems/EventSystem';
import { buyItemFromShop, consumeInventoryItem } from '@/game/systems/InventorySystem';
import { resolveNpcPlacements } from '@/game/systems/ScheduleSystem';
import { accumulateWalkTime, advanceTime, startNextDay } from '@/game/systems/TimeSystem';
import {
  loadGameFromSlot,
  loadLatestSave,
  saveGameToSlot,
  type SaveSlotId,
} from '@/services/save/SaveService';
import type { AnyNpcId, GameEventDefinition, GameSave, InteractionPrompt, NpcId } from '@/types/game';

let toastSeq = 1;

export class GameController {
  private readonly store: AppStore;
  private readonly bridge: GameEventBridge;
  private unsubs: Array<() => void> = [];
  private walkRemainderMs = 0;
  private eventQueue: GameEventDefinition[] = [];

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
        this.checkAndQueueEvents('enterLocation', { location: locationId });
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
      this.enterEveningIfAllowed();
    }
  }

  enterEveningIfAllowed(): void {
    const state = this.getState();
    if (state.gameTime.day >= MAX_DAYS) {
      this.notify('Today is the Sakura Festival! Enjoy the celebration!', 'info');
      return;
    }
    if (state.gameTime.hour < 16) {
      this.notify('Classes are still in session! You can head home after 16:00.', 'info');
      return;
    }
    const nextTime =
      state.gameTime.hour < 18
        ? { ...state.gameTime, hour: 18, minute: 0, period: 'evening' as const }
        : state.gameTime;
    this.store.dispatch(replaceGameState({ ...state, gameTime: nextTime }));
    this.openModal('evening');
  }

  runActivity(activityId: string): void {
    const res = performActivity(this.getState(), activityId);
    if (!res.ok) {
      this.notify(res.reason ?? 'Cannot do that right now.', 'warning');
      return;
    }

    this.store.dispatch(replaceGameState(res.state));
    res.toasts.forEach((t) => this.notify(t.text, t.tone));
    this.bridge.emit('sfx:play', { id: 'menu_confirm' });

    if (res.state.gameTime.hour >= 18 && res.state.gameTime.day < MAX_DAYS) {
      this.store.dispatch(setActiveModal('evening'));
      this.notify('School closed at 18:00 — heading home for the evening.', 'info');
      return;
    }

    this.store.dispatch(setActiveModal(null));
    this.syncNpcSchedules();
    const hadEvent = this.checkAndQueueEvents('activityComplete', { activityId });
    if (!hadEvent) {
      this.store.dispatch(setInspectMessage(res.resultText));
    }
  }

  runEveningActivity(activityId: 'evening_study' | 'evening_relax'): void {
    const res = performActivity(this.getState(), activityId);
    if (!res.ok) {
      this.notify(res.reason ?? 'Too tired for that tonight.', 'warning');
      return;
    }
    this.store.dispatch(replaceGameState(res.state));
    res.toasts.forEach((t) => this.notify(t.text, t.tone));
    this.notify(res.resultText, 'positive');
  }

  messageFriendInEvening(npcId: NpcId): void {
    const state = this.getState();
    if (state.gameTime.hour >= 22 || state.player.energy < 10) {
      this.notify('Too tired or too late to chat tonight.', 'warning');
      return;
    }
    const applied = applyEffects(state, [
      { type: 'stat', stat: 'energy', delta: -10 },
      { type: 'stat', stat: 'happiness', delta: 5 },
      { type: 'friendship', npc: npcId, delta: 4 },
      { type: 'counter', counter: 'social', delta: 1 },
      { type: 'advanceTime', minutes: 60 },
    ]);
    this.store.dispatch(replaceGameState(applied.state));
    applied.toasts.forEach((t) => this.notify(t.text, t.tone));
  }

  sleepToNextDay(): void {
    const prev = this.getState();
    const nextTime = startNextDay(prev.gameTime);
    const nextState: GameSave = {
      ...prev,
      gameTime: nextTime,
      currentLocation: 'entrance',
      player: {
        ...prev.player,
        energy: 100,
        money: prev.player.money + DAILY_ALLOWANCE,
        currentLocation: 'entrance',
      },
      npcs: prev.npcs.map((n) => ({ ...n, giftedToday: false, talkedToday: false })),
      attendedBlocksToday: [],
    };
    this.store.dispatch(replaceGameState(nextState));
    this.store.dispatch(setActiveModal(null));
    this.bridge.emit('world:unfreeze');
    this.bridge.emit('world:loadLocation', { locationId: 'entrance', spawnId: 'default' });
    this.notify(`Good morning! Day ${nextTime.day} begins (+¥${DAILY_ALLOWANCE} allowance).`, 'positive');
    this.autosaveQuietly();
  }

  useItem(itemId: string): void {
    const res = consumeInventoryItem(this.getState(), itemId);
    if (!res.ok) {
      this.notify(res.reason ?? 'Cannot use that item right now.', 'info');
      return;
    }
    this.store.dispatch(replaceGameState(res.state));
    this.bridge.emit('sfx:play', { id: 'menu_confirm' });
    if (res.message) this.notify(res.message, 'positive');
  }

  buyItem(itemId: string): void {
    const res = buyItemFromShop(this.getState(), itemId);
    if (!res.ok) {
      this.notify(res.reason ?? 'Cannot purchase item.', 'warning');
      return;
    }
    this.store.dispatch(replaceGameState(res.state));
    this.bridge.emit('sfx:play', { id: 'menu_confirm' });
    if (res.message) this.notify(res.message, 'positive');
  }

  async saveToSlot(slotId: SaveSlotId): Promise<void> {
    await saveGameToSlot(slotId, this.getState());
    this.notify('Game progress saved!', 'positive');
  }

  async loadFromSlot(slotId: SaveSlotId): Promise<void> {
    const loaded = await loadGameFromSlot(slotId);
    this.applyLoadedSave(loaded);
    this.notify(`Loaded Day ${loaded.gameTime.day} save!`, 'positive');
  }

  async continueLatestSave(): Promise<boolean> {
    try {
      const latest = await loadLatestSave();
      if (!latest) return false;
      this.applyLoadedSave(latest);
      this.notify(`Welcome back, ${latest.player.name}!`, 'positive');
      return true;
    } catch (err) {
      this.notify(
        err instanceof Error ? err.message : 'Failed to load previous save.',
        'warning',
      );
      return false;
    }
  }

  private applyLoadedSave(loaded: GameSave): void {
    this.eventQueue = [];
    this.store.dispatch(loadSaveState(loaded));
    this.store.dispatch(setActiveModal(null));
    this.store.dispatch(closeDialogue());
    this.bridge.emit('world:playerAppearance', { appearance: loaded.player.appearance });
    this.bridge.emit('world:unfreeze');
    this.bridge.emit('world:loadLocation', {
      locationId: loaded.currentLocation,
      spawnId: 'default',
    });
    this.syncNpcSchedules();
  }

  autosaveQuietly(): void {
    saveGameToSlot('auto', this.getState()).catch(() => {});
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
      this.triggerEndingFlow();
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
    const completedAnEvent = Boolean(active.onCompleteEventId);
    if (active.npcId && state.npcs.some((n) => n.id === active.npcId)) {
      state = {
        ...state,
        gameTime: advanceTime(state.gameTime, 5),
      };
    }
    this.store.dispatch(replaceGameState(state));
    this.store.dispatch(closeDialogue());

    if (state.gameTime.hour >= 18 && state.gameTime.day < MAX_DAYS) {
      this.openModal('evening');
      return;
    }

    this.bridge.emit('world:unfreeze');
    this.syncNpcSchedules();
    if (completedAnEvent) this.autosaveQuietly();
    this.drainEventQueue();
  }

  triggerEndingFlow(): void {
    const state = this.getState();
    const { endingId } = computeEnding(state);
    this.store.dispatch(recordUnlockedEnding(endingId));
    this.store.dispatch(closeDialogue());
    this.store.dispatch(openEnding(endingId));
    this.bridge.emit('world:freeze');
    this.bridge.emit('sfx:play', { id: 'bell' });
    this.autosaveQuietly();
  }

  restartNewWeek(): void {
    const prev = this.getState();
    this.eventQueue = [];
    this.store.dispatch(
      startNewGame({
        name: prev.player.name,
        appearance: prev.player.appearance,
        unlockedEndings: prev.unlockedEndings,
      }),
    );
    this.store.dispatch(setActiveModal(null));
    this.bridge.emit('world:unfreeze');
    this.bridge.emit('world:loadLocation', { locationId: 'entrance', spawnId: 'default' });
  }

  checkAndQueueEvents(
    trigger: GameEventDefinition['trigger'],
    ctx: EventTriggerContext = {},
  ): boolean {
    const matched = findTriggeredEvents(this.getState(), trigger, ctx);
    if (matched.length === 0) return false;
    for (const ev of matched) {
      if (!this.eventQueue.some((q) => q.id === ev.id)) {
        this.eventQueue.push(ev);
      }
    }
    this.drainEventQueue();
    return true;
  }

  private drainEventQueue(): void {
    const ui = this.store.getState().ui;
    if (ui.dialogue || ui.activeModal === 'ending' || ui.activeModal === 'evening') return;
    const next = this.eventQueue.shift();
    if (!next) return;

    if (next.effects?.length) {
      this.commitEffects(next.effects);
    }
    if (next.dialogueId) {
      this.startDialogueById(next.dialogueId, undefined, next.id);
    } else {
      const state = this.getState();
      if (!state.completedEvents.includes(next.id)) {
        this.store.dispatch(
          replaceGameState({
            ...state,
            completedEvents: [...state.completedEvents, next.id],
          }),
        );
      }
      this.drainEventQueue();
    }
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

    if (nextTime.hour >= 18 && prev.gameTime.hour < 18 && nextTime.day < MAX_DAYS) {
      this.openModal('evening');
      this.notify('School closed at 18:00 — heading home for the evening.', 'info');
      return;
    }

    if (nextTime.period !== prev.gameTime.period) {
      this.syncNpcSchedules();
    }
  }
}
