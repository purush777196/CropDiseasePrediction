export const quickActions = [
  {
    key: 'weather',
    title: 'Weather Today',
    subtitle: 'Check spray conditions',
    to: '/weather',
    tone: 'blue',
  },
  {
    key: 'market',
    title: 'Market Prices',
    subtitle: 'Check crop prices',
    to: '/market',
    tone: 'green',
  },
  {
    key: 'tips',
    title: 'Crop Tips',
    subtitle: 'Expert farming tips',
    to: '/tips',
    tone: 'orange',
  },
  {
    key: 'history',
    title: 'My History',
    subtitle: 'View past scans',
    to: '/history',
    tone: 'purple',
  },
];

export const weatherSummary = {
  location: 'Krishna District, Andhra Pradesh',
  temperature: 31,
  humidity: 68,
  rainChance: 24,
  windSpeed: 13,
  spraySafe: true,
  sunrise: '05:42 AM',
  sunset: '06:39 PM',
  advisory: 'Spray window is favorable this morning. Keep an eye on wind after noon.',
};

export const weatherForecast = [
  { day: 'Mon', icon: '☀️', temp: 31, rain: 6 },
  { day: 'Tue', icon: '⛅', temp: 30, rain: 18 },
  { day: 'Wed', icon: '🌧️', temp: 28, rain: 72 },
  { day: 'Thu', icon: '☀️', temp: 32, rain: 8 },
  { day: 'Fri', icon: '⛅', temp: 31, rain: 20 },
  { day: 'Sat', icon: '☀️', temp: 33, rain: 10 },
  { day: 'Sun', icon: '🌦️', temp: 29, rain: 45 },
];

export const marketPrices = [
  { crop: 'Rice', price: 2440, previous: 2385, district: 'Guntur', state: 'Andhra Pradesh', trend: 'up' },
  { crop: 'Rice', price: 2510, previous: 2500, district: 'West Godavari', state: 'Andhra Pradesh', trend: 'steady' },
  { crop: 'Cotton', price: 6520, previous: 6610, district: 'Warangal', state: 'Telangana', trend: 'down' },
  { crop: 'Tomato', price: 1860, previous: 1825, district: 'Kurnool', state: 'Andhra Pradesh', trend: 'up' },
  { crop: 'Maize', price: 1985, previous: 1985, district: 'Davangere', state: 'Karnataka', trend: 'steady' },
  { crop: 'Maize', price: 2100, previous: 2050, district: 'Nizamabad', state: 'Telangana', trend: 'up' },
  { crop: 'Jowar', price: 2850, previous: 2900, district: 'Solapur', state: 'Maharashtra', trend: 'down' },
  { crop: 'Jowar', price: 2780, previous: 2750, district: 'Kurnool', state: 'Andhra Pradesh', trend: 'up' },
  { crop: 'Mirchi', price: 18500, previous: 18200, district: 'Guntur', state: 'Andhra Pradesh', trend: 'up' },
  { crop: 'Mirchi', price: 17900, previous: 18100, district: 'Khammam', state: 'Telangana', trend: 'down' },
  { crop: 'Potato', price: 1240, previous: 1190, district: 'Agra', state: 'Uttar Pradesh', trend: 'up' },
  { crop: 'Sugarcane', price: 3120, previous: 3060, district: 'Kolhapur', state: 'Maharashtra', trend: 'up' },
  { crop: 'Cashew', price: 12840, previous: 12710, district: 'Mangalore', state: 'Karnataka', trend: 'up' },
  { crop: 'Wheat', price: 2245, previous: 2290, district: 'Indore', state: 'Madhya Pradesh', trend: 'down' },
  { crop: 'Wheat', price: 2310, previous: 2280, district: 'Ludhiana', state: 'Punjab', trend: 'up' },
];

export const cropTips = [
  {
    title: 'Use morning light for scanning',
    detail: 'Natural light improves AI accuracy and reveals leaf texture clearly.',
  },
  {
    title: 'Avoid heavily damaged leaves',
    detail: 'Choose a representative leaf that still shows the disease pattern well.',
  },
  {
    title: 'Keep spray intervals consistent',
    detail: 'Follow the recommended recovery schedule and do not spray in strong wind.',
  },
  {
    title: 'Mix fertilizer carefully',
    detail: 'Apply nutrition only as recommended so the plant recovers without stress.',
  },
];

export const historySeed = [
  {
    id: 'scan-1001',
    crop: 'Tomato',
    disease: 'Tomato leaf blight',
    scientificName: 'Alternaria solani',
    confidence: 94,
    severity: 'High',
    status: 'diseased',
    createdAt: '2026-06-25T08:20:00Z',
  },
  {
    id: 'scan-1002',
    crop: 'Rice',
    disease: 'Healthy',
    scientificName: 'Oryza sativa',
    confidence: 98,
    severity: 'Low',
    status: 'healthy',
    createdAt: '2026-06-24T07:35:00Z',
  },
  {
    id: 'scan-1003',
    crop: 'Potato',
    disease: 'Late Blight',
    scientificName: 'Phytophthora infestans',
    confidence: 89,
    severity: 'Medium',
    status: 'diseased',
    createdAt: '2026-06-23T09:10:00Z',
  },
  {
    id: 'scan-1004',
    crop: 'Cashew',
    disease: 'Anthracnose',
    scientificName: 'Colletotrichum gloeosporioides',
    confidence: 87,
    severity: 'Medium',
    status: 'diseased',
    createdAt: '2026-06-22T06:55:00Z',
  },
];

export const profileDefaults = {
  name: 'Ravi Kumar',
  phone: '+91 98765 43210',
  village: 'Velpuru, Andhra Pradesh',
  language: 'en',
  notifications: true,
};

export const navigationItems = [
  { label: 'Home', to: '/' },
  { label: 'History', to: '/history' },
  { label: 'Weather', to: '/weather' },
  { label: 'Market Prices', to: '/market' },
  { label: 'Tips', to: '/tips' },
  { label: 'Profile', to: '/profile' },
];