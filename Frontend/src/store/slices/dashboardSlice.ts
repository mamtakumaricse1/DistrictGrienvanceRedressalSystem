import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { DashboardKPIs, ChartData } from '../../types';
import { dashboardService } from '../../services/dashboardService';

interface DashboardState {
  kpis: DashboardKPIs | null;
  charts: ChartData | null;
  loading: boolean;
  error: string | null;
}

const initialState: DashboardState = {
  kpis: null,
  charts: null,
  loading: false,
  error: null,
};

export const fetchDashboard = createAsyncThunk('dashboard/fetchAll', async () => {
  const [kpisRes, chartsRes] = await Promise.all([
    dashboardService.getKPIs(),
    dashboardService.getCharts(),
  ]);
  return { kpis: kpisRes.data.data, charts: chartsRes.data.data };
});

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending, (state) => { state.loading = true; })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.kpis = action.payload.kpis;
        state.charts = action.payload.charts;
      })
      .addCase(fetchDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to load dashboard';
      });
  },
});

export default dashboardSlice.reducer;
