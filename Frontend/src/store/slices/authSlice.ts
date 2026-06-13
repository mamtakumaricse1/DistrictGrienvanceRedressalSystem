import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { User, AuthState } from '../../types';

/**
 * Persists auth tokens in localStorage for SPA convenience.
 * SECURITY NOTE: For maximum security in production, migrate to httpOnly cookies
 * set by the backend to prevent XSS token theft. Backend RBAC is the real security boundary.
 */
const loadFromStorage = (): Partial<AuthState> => {
  try {
    const stored = localStorage.getItem('dgp_auth');
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
};

const stored = loadFromStorage();

const initialState: AuthState = {
  user: stored.user || null,
  accessToken: stored.accessToken || null,
  refreshToken: stored.refreshToken || null,
  isAuthenticated: !!stored.accessToken,
  loading: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    loginSuccess: (state, action: PayloadAction<{ user: User; accessToken: string; refreshToken: string }>) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.isAuthenticated = true;
      state.loading = false;
      localStorage.setItem('dgp_auth', JSON.stringify({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }));
    },
    setTokens: (state, action: PayloadAction<{ accessToken: string; refreshToken: string }>) => {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      localStorage.setItem('dgp_auth', JSON.stringify({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }));
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      localStorage.removeItem('dgp_auth');
    },
  },
});

export const { setLoading, loginSuccess, setTokens, logout } = authSlice.actions;
export default authSlice.reducer;
