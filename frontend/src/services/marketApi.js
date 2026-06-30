import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Fetch market prices for crops.
 * @param {string} [crop] - optional crop filter
 * @returns {Promise<Object>} market price data
 */
export async function getMarketPrices(crop) {
  const { data } = await axios.get(`${API_BASE}/market`, {
    params: crop ? { crop } : {},
  });
  return data;
}
