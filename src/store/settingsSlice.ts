import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { DEFAULT_SETTINGS } from '@/constants/game';
import type { GameSettings } from '@/types/game';

const initialState: GameSettings = { ...DEFAULT_SETTINGS };

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setSettings(_state, action: PayloadAction<GameSettings>) {
      return action.payload;
    },
    updateSettings(state, action: PayloadAction<Partial<GameSettings>>) {
      return { ...state, ...action.payload };
    },
  },
});

export const { setSettings, updateSettings } = settingsSlice.actions;
export default settingsSlice.reducer;
