import { configureStore } from '@reduxjs/toolkit';
import authReducer      from './authSlice';
import cryptoReducer    from './cryptoSlice';
import portfolioReducer from './portfolioSlice';
import watchlistReducer from './watchlistSlice';

export const store = configureStore({
  reducer: {
    auth:      authReducer,
    crypto:    cryptoReducer,
    portfolio: portfolioReducer,
    watchlist: watchlistReducer,
  },
});
