import api from './axiosInstance';

export const fetchMarkets    = (currency = 'usd', limit = 20) =>
  api.get(`/crypto/markets?currency=${currency}&limit=${limit}`);

export const fetchCoinDetail = (coinId) =>
  api.get(`/crypto/coin/${coinId}`);

export const fetchHistory    = (coinId, days = 7, currency = 'usd') =>
  api.get(`/crypto/history/${coinId}?days=${days}&currency=${currency}`);

export const fetchPricesBulk = (ids = []) =>
  api.get(`/crypto/prices?ids=${ids.join(',')}`);

export const searchCoinsAPI  = (q) =>
  api.get(`/crypto/search?q=${encodeURIComponent(q)}`);

export const fetchFxRate     = () =>
  api.get('/crypto/fx');
