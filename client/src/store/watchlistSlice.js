import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axiosInstance';

export const fetchWatchlist = createAsyncThunk('watchlist/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/watchlist');
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

export const addToWatchlist = createAsyncThunk('watchlist/add',
  async (data, { rejectWithValue }) => {
    try {
      const res = await api.post('/watchlist/add', data);
      return res.data.coins;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

export const removeFromWatchlist = createAsyncThunk('watchlist/remove',
  async (coinId, { rejectWithValue }) => {
    try {
      const res = await api.delete(`/watchlist/${coinId}`);
      return res.data.coins;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

const watchlistSlice = createSlice({
  name: 'watchlist',
  initialState: { coins: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWatchlist.pending,          (state) => { state.loading = true; })
      .addCase(fetchWatchlist.fulfilled,        (state, action) => { state.loading = false; state.coins = action.payload; })
      .addCase(fetchWatchlist.rejected,         (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(addToWatchlist.fulfilled,        (state, action) => { state.coins = action.payload; })
      .addCase(removeFromWatchlist.fulfilled,   (state, action) => { state.coins = action.payload; });
  },
});

export default watchlistSlice.reducer;
