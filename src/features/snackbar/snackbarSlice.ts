import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface SnackbarMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface SnackbarState {
  messages: SnackbarMessage[];
}

const initialState: SnackbarState = { messages: [] };

const snackbarSlice = createSlice({
  name: 'snackbar',
  initialState,
  reducers: {
    pushMessage(state, action: PayloadAction<Omit<SnackbarMessage, 'id'>>) {
      const id = Math.random().toString(36).slice(2);
      state.messages.push({ id, ...action.payload });
    },
    removeMessage(state, action: PayloadAction<string>) {
      state.messages = state.messages.filter(m => m.id !== action.payload);
    },
    clearMessages() { return initialState; }
  }
});

export const { pushMessage, removeMessage, clearMessages } = snackbarSlice.actions;
export default snackbarSlice.reducer;
