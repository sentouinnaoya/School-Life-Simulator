import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { createNewGameState } from '@/constants/game';
import type { EndingId, GameSave, LocationId, PlayerAppearance, Position } from '@/types/game';

export interface GameStateSlice {
  initialized: boolean;
  save: GameSave;
}

const initialState: GameStateSlice = {
  initialized: false,
  save: createNewGameState(),
};

const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    startNewGame(
      state,
      action: PayloadAction<{ name: string; appearance: PlayerAppearance; unlockedEndings?: EndingId[] }>,
    ) {
      const fresh = createNewGameState(action.payload.name, action.payload.appearance);
      if (action.payload.unlockedEndings) {
        fresh.unlockedEndings = [...action.payload.unlockedEndings];
      }
      state.save = fresh;
      state.initialized = true;
    },
    loadSaveState(state, action: PayloadAction<GameSave>) {
      state.save = action.payload;
      state.initialized = true;
    },
    replaceGameState(state, action: PayloadAction<GameSave>) {
      state.save = action.payload;
      state.initialized = true;
    },
    setPlayerLocation(
      state,
      action: PayloadAction<{ location: LocationId; position?: Position }>,
    ) {
      state.save.currentLocation = action.payload.location;
      state.save.player.currentLocation = action.payload.location;
      if (action.payload.position) {
        state.save.player.position = action.payload.position;
      }
    },
    setPlayerPosition(state, action: PayloadAction<Position>) {
      state.save.player.position = action.payload;
    },
    recordUnlockedEnding(state, action: PayloadAction<EndingId>) {
      if (!state.save.unlockedEndings.includes(action.payload)) {
        state.save.unlockedEndings.push(action.payload);
      }
    },
  },
});

export const {
  startNewGame,
  loadSaveState,
  replaceGameState,
  setPlayerLocation,
  setPlayerPosition,
  recordUnlockedEnding,
} = gameSlice.actions;

export default gameSlice.reducer;
