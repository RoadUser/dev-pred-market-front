import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
  connected: boolean;
  publicKey?: string;
  servers: string[];
}

const initialState: AuthState = {
  connected: false,
  servers: [],
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setConnected(state, action: PayloadAction<{ connected: boolean; publicKey?: string }>) {
      state.connected = action.payload.connected;
      if (action.payload.publicKey) state.publicKey = action.payload.publicKey;
    },
    setServers(state, action: PayloadAction<string[]>) {
      state.servers = action.payload;
    },
    resetAuth() { return initialState; }
  }
});

export const { setConnected, setServers, resetAuth } = authSlice.actions;
export default authSlice.reducer;
