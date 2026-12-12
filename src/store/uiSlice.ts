import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ActiveDialogue, EndingId, InteractionPrompt, ToastMessage } from '@/types/game';

export type ActiveModal =
  | null
  | 'pause'
  | 'inventory'
  | 'relationships'
  | 'status'
  | 'map'
  | 'save'
  | 'settings'
  | 'activity'
  | 'shop'
  | 'evening'
  | 'ending';

export interface ActivityMenuState {
  title: string;
  activityIds: string[];
}

export interface UIState {
  worldReady: boolean;
  prompt: InteractionPrompt | null;
  dialogue: ActiveDialogue | null;
  activeModal: ActiveModal;
  activityMenu: ActivityMenuState | null;
  activeEnding: EndingId | null;
  toasts: ToastMessage[];
  inspectMessage: string | null;
}

const initialState: UIState = {
  worldReady: false,
  prompt: null,
  dialogue: null,
  activeModal: null,
  activityMenu: null,
  activeEnding: null,
  toasts: [],
  inspectMessage: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setWorldReady(state, action: PayloadAction<boolean>) {
      state.worldReady = action.payload;
    },
    setPrompt(state, action: PayloadAction<InteractionPrompt | null>) {
      state.prompt = action.payload;
    },
    openDialogue(state, action: PayloadAction<ActiveDialogue>) {
      state.dialogue = action.payload;
      state.inspectMessage = null;
    },
    updateDialogueNode(state, action: PayloadAction<string>) {
      if (state.dialogue) {
        state.dialogue.nodeId = action.payload;
      }
    },
    closeDialogue(state) {
      state.dialogue = null;
    },
    setActiveModal(state, action: PayloadAction<ActiveModal>) {
      state.activeModal = action.payload;
      if (action.payload !== 'activity') {
        state.activityMenu = null;
      }
    },
    openActivityMenu(state, action: PayloadAction<ActivityMenuState>) {
      state.activityMenu = action.payload;
      state.activeModal = 'activity';
    },
    openEnding(state, action: PayloadAction<EndingId>) {
      state.activeEnding = action.payload;
      state.activeModal = 'ending';
      state.dialogue = null;
    },
    setInspectMessage(state, action: PayloadAction<string | null>) {
      state.inspectMessage = action.payload;
    },
    pushToast(state, action: PayloadAction<ToastMessage>) {
      state.toasts.push(action.payload);
      if (state.toasts.length > 4) {
        state.toasts.shift();
      }
    },
    dismissToast(state, action: PayloadAction<string>) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
    resetUI() {
      return initialState;
    },
  },
});

export const {
  setWorldReady,
  setPrompt,
  openDialogue,
  updateDialogueNode,
  closeDialogue,
  setActiveModal,
  openActivityMenu,
  openEnding,
  setInspectMessage,
  pushToast,
  dismissToast,
  resetUI,
} = uiSlice.actions;

export default uiSlice.reducer;
