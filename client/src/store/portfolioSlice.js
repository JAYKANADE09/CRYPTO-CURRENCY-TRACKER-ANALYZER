import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axiosInstance';

export const fetchPortfolio = createAsyncThunk('portfolio/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/portfolio');
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

export const addHolding = createAsyncThunk('portfolio/add',
  async (data, { rejectWithValue }) => {
    try {
      const res = await api.post('/portfolio/add', data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

export const removeHolding = createAsyncThunk('portfolio/remove',
  async (holdingId, { rejectWithValue }) => {
    try {
      const res = await api.delete(`/portfolio/${holdingId}`);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

const portfolioSlice = createSlice({
  name: 'portfolio',
  initialState: { holdings: [], summary: null, loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPortfolio.pending,   (state) => { state.loading = true; })
      .addCase(fetchPortfolio.fulfilled, (state, action) => {
        state.loading = false;
        state.holdings = action.payload.holdings;
        state.summary  = action.payload.summary;
      })
      .addCase(fetchPortfolio.rejected,  (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(addHolding.fulfilled,     (state, action) => { state.holdings = action.payload.holdings; })
      .addCase(removeHolding.fulfilled,  (state, action) => { state.holdings = action.payload.holdings; });
  },
});

export default portfolioSlice.reducer;
