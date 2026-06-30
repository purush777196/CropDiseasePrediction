const axios = require("axios");

// @desc   Get weather data for a location
// @route  GET /api/weather
exports.getWeather = async (req, res) => {
  try {
    const lat = req.query.lat || 16.3067; // Default to Guntur
    const lon = req.query.lon || 80.4365;
    const lang = req.query.lang || "en";
    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (!apiKey || apiKey === "your_actual_key_here") {
      return res.status(400).json({ error: "OPENWEATHER_API_KEY is missing in backend .env file" });
    }

    // 1. Fetch Current Weather
    const currentRes = await axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=${lang}`);
    const current = currentRes.data;

    // 2. Fetch Forecast (5-day / 3-hour)
    const forecastRes = await axios.get(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=${lang}`);
    
    // 3. Group Forecast by Day
    const dailyForecasts = [];
    const grouped = {};
    forecastRes.data.list.forEach(item => {
      const date = item.dt_txt.split(' ')[0];
      if (!grouped[date]) grouped[date] = [];
      grouped[date].push(item);
    });

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    let count = 0;
    for (const date in grouped) {
      if (count >= 7) break;
      const dayData = grouped[date];
      
      const maxTemp = Math.max(...dayData.map(d => d.main.temp_max));
      const rainProb = Math.max(...dayData.map(d => (d.pop || 0) * 100));
      
      const dateObj = new Date(date);
      const dayName = days[dateObj.getDay()];

      let icon = '☀️';
      if (rainProb > 50) icon = '🌧️';
      else if (rainProb > 20) icon = '🌦️';
      else if (dayData.some(d => d.clouds?.all > 40)) icon = '⛅';

      dailyForecasts.push({
        day: dayName,
        icon: icon,
        temp: Math.round(maxTemp),
        rain: Math.round(rainProb)
      });
      count++;
    }

    // 4. Format Sunrise & Sunset
    const sunriseDate = new Date(current.sys.sunrise * 1000);
    const sunsetDate = new Date(current.sys.sunset * 1000);
    const formattedSunrise = sunriseDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const formattedSunset = sunsetDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    // Try to find current pop from the first forecast window if available
    const rainChance = dailyForecasts.length > 0 ? dailyForecasts[0].rain : 0;

    const result = {
      temperature: Math.round(current.main.temp),
      humidity: current.main.humidity,
      wind: Math.round(current.wind.speed * 3.6), // Convert m/s to km/h
      rain_chance: rainChance,
      sunrise: formattedSunrise,
      sunset: formattedSunset,
      location: current.name,
      forecast: dailyForecasts
    };

    res.json(result);
  } catch (err) {
    const status = err.response?.status || 500;
    const message = err.response?.data?.message || err.message;
    res.status(status).json({ error: `Weather API Error: ${message}` });
  }
};
