import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
});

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

export async function fetchWeather(lang = 'en') {
  const { data } = await api.get(`/weather?lang=${lang}`, {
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
