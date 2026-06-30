import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Fetch weather data for a given location.
 * @param {string} location
 * @returns {Promise<Object>} weather data
 */
export async function getWeather(location) {
  const { data } = await axios.get(`${API_BASE}/weather`, {
    params: { location },
  });
  return data;
}
