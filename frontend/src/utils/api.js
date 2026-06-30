import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
});

// Interceptor to attach token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cropguard-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

export async function loginUser(identifier, password) {
  const { data } = await api.post('/login', { identifier, password });
  return data;
}

export async function registerUser(name, identifier, password) {
  const { data } = await api.post('/register', { name, identifier, password });
  return data;
}

export async function predictDisease(imageFile, lang = 'en') {
  const formData = new FormData();
  formData.append('image', imageFile);
  formData.append('lang', lang);

  const { data } = await api.post('/predict', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
      'X-Language': lang,
    },
  });

  return data;
}

export async function fetchWeather(lat, lon, lang = 'en') {
  const { data } = await api.get(`/weather?lat=${lat}&lon=${lon}&lang=${lang}`, {
    headers: { 'X-Language': lang },
  });
  return data;
}

export async function fetchMarketPrices(lang = 'en') {
  const { data } = await api.get(`/market?lang=${lang}`, {
    headers: { 'X-Language': lang },
  });
  return data;
}

export async function fetchHistory() {
  const { data } = await api.get('/history');
  return data;
}

export async function deleteHistoryScan(id) {
  const { data } = await api.delete(`/history/${id}`);
  return data;
}
