import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchMarkets, fetchFxRate } from '../api/cryptoApi';

export const loadMarkets = createAsyncThunk('crypto/loadMarkets',
  async (params = {}, { rejectWithValue }) => {
    try {
      const { currency = 'usd', limit = 20 } = params;
      const res = await fetchMarkets(currency, limit);
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load market data. Check your internet connection.';
      return rejectWithValue(msg);
    }
  }
);

export const loadFxRate = createAsyncThunk('crypto/loadFxRate',
  async () => {
    try {
      const res = await fetchFxRate();
      return res.data.rate;
    } catch {
      return 83.5;
    }
  }
);

const cryptoSlice = createSlice({
  name: 'crypto',
  initialState: {
    coins:     [],
    fxRate:    83.5,
    currency:  'USD',
    loading:   false,
    error:     null,
    updatedAt: null,
    stale:     false,
  },
  reducers: {
    liveUpdateCoins: (state, action) => {
      const payload    = action.payload;
      state.coins      = payload.coins || payload;
      state.updatedAt  = payload.updatedAt || new Date().toISOString();
      state.stale      = payload.stale || false;
      state.error      = null;
    },
    setCurrency: (state, action) => {
      state.currency = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadMarkets.pending,   (state) => { state.loading = true; state.error = null; })
      .addCase(loadMarkets.fulfilled, (state, action) => {
        state.loading   = false;
        state.coins     = action.payload.coins || action.payload;
        state.updatedAt = action.payload.updatedAt || new Date().toISOString();
        state.error     = null;
      })
      .addCase(loadMarkets.rejected,  (state, action) => {
        state.loading = false;
        state.error   = action.payload;
      })
      .addCase(loadFxRate.fulfilled, (state, action) => {
        state.fxRate = action.payload;
      });
  },
});

export const { liveUpdateCoins, setCurrency, clearError } = cryptoSlice.actions;
export default cryptoSlice.reducer;
