import { configureStore } from '@reduxjs/toolkit';
import gameReducer from './gameSlice';
import uiReducer from './uiSlice';
import settingsReducer from './settingsSlice';

export function makeStore() {
  return configureStore({
    reducer: {
      game: gameReducer,
      ui: uiReducer,
      settings: settingsReducer,
    },
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
