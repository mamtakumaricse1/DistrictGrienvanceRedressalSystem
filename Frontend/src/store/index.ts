import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import grievanceReducer from './slices/grievanceSlice';
import dashboardReducer from './slices/dashboardSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    grievances: grievanceReducer,
    dashboard: dashboardReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
