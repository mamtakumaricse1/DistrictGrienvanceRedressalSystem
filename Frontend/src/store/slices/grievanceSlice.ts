import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Grievance } from '../../types';
import { grievanceService } from '../../services/grievanceService';

interface GrievanceState {
  list: Grievance[];
  current: Grievance | null;
  loading: boolean;
  error: string | null;
  pagination: { page: number; pageSize: number; total: number; totalPages: number } | null;
}

const initialState: GrievanceState = {
  list: [],
  current: null,
  loading: false,
  error: null,
  pagination: null,
};

export const fetchGrievances = createAsyncThunk(
  'grievances/search',
  async (params: Record<string, string | number | undefined>, { rejectWithValue }) => {
    try {
      const { data } = await grievanceService.search(params);
      return data;
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      return rejectWithValue(msg || 'Failed to load grievances');
    }
  }
);

export const fetchGrievanceById = createAsyncThunk('grievances/getById', async (id: number) => {
  const { data } = await grievanceService.getById(id);
  return data.data;
});

const grievanceSlice = createSlice({
  name: 'grievances',
  initialState,
  reducers: {
    clearCurrent: (state) => { state.current = null; },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGrievances.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchGrievances.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.data || [];
        state.pagination = action.payload.pagination || null;
      })
      .addCase(fetchGrievances.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || action.error.message || 'Failed to fetch grievances';
        state.list = [];
      })
      .addCase(fetchGrievanceById.fulfilled, (state, action: PayloadAction<Grievance>) => {
        state.current = action.payload;
      });
  },
});

export const { clearCurrent, clearError } = grievanceSlice.actions;
export default grievanceSlice.reducer;
