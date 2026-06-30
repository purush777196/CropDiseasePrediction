import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Send an image to the prediction API.
 * @param {File} imageFile
 * @returns {Promise<Object>} prediction result
 */
export async function getPrediction(imageFile) {
  const formData = new FormData();
  formData.append('image', imageFile);
  const { data } = await axios.post(`${API_BASE}/predict`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}
