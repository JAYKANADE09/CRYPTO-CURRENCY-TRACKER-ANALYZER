import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axiosInstance';

export const registerUser = createAsyncThunk('auth/register',
  async (data, { rejectWithValue }) => {
    try {
      const res = await api.post('/auth/register', data);
      localStorage.setItem('token', res.data.token);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Registration failed');
    }
  }
);

export const loginUser = createAsyncThunk('auth/login',
  async (data, { rejectWithValue }) => {
    try {
      const res = await api.post('/auth/login', data);
      localStorage.setItem('token', res.data.token);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Login failed');
    }
  }
);

export const fetchMe = createAsyncThunk('auth/fetchMe',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/auth/me');
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

export const updateCurrency = createAsyncThunk('auth/updateCurrency',
  async (currency, { rejectWithValue }) => {
    try {
      const res = await api.put('/auth/currency', { currency });
      return res.data.preferredCurrency;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    token: localStorage.getItem('token') || null,
    loading: false,
    error: null,
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.error = null;
      localStorage.removeItem('token');
    },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    const pending   = (state) => { state.loading = true; state.error = null; };
    const rejected  = (state, action) => { state.loading = false; state.error = action.payload; };

    builder
      .addCase(registerUser.pending,  pending)
      .addCase(registerUser.fulfilled,(state, action) => { state.loading = false; state.user = action.payload; state.token = action.payload.token; })
      .addCase(registerUser.rejected, rejected)
      .addCase(loginUser.pending,     pending)
      .addCase(loginUser.fulfilled,   (state, action) => { state.loading = false; state.user = action.payload; state.token = action.payload.token; })
      .addCase(loginUser.rejected,    rejected)
      .addCase(fetchMe.fulfilled,     (state, action) => { state.user = action.payload; })
      .addCase(updateCurrency.fulfilled,(state, action) => { if (state.user) state.user.preferredCurrency = action.payload; });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
