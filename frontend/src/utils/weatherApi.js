/**
 * Fetches live weather data from the free Open-Meteo API based on coordinates.
 */
export async function fetchLiveWeather(lat, lon) {
  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=relativehumidity_2m,precipitation_probability,windspeed_10m&daily=sunrise,sunset&timezone=auto`
    );
    const data = await res.json();

    if (!data.current_weather) {
      throw new Error('No weather data returned');
    }

    const temp = Math.round(data.current_weather.temperature);
    const windSpeed = Math.round(data.current_weather.windspeed);
    
    // Get humidity and rain chance from hourly data (use the current hour index, roughly 0 if not matching exact time)
    // For simplicity, we just take the first hour of the current day.
    const humidity = data.hourly?.relativehumidity_2m?.[0] || 60;
    const rainChance = data.hourly?.precipitation_probability?.[0] || 0;

    // Parse sunrise/sunset
    const sunriseStr = data.daily?.sunrise?.[0];
    const sunsetStr = data.daily?.sunset?.[0];
    const formatTime = (isoString) => {
      if (!isoString) return '--:--';
      const d = new Date(isoString);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    // Define "Spray Safe" logic: Wind < 15 km/h, Rain Chance < 30%
    const spraySafe = windSpeed < 15 && rainChance < 30;

    return {
      temperature: temp,
      humidity: humidity,
      rainChance: rainChance,
      windSpeed: windSpeed,
      spraySafe: spraySafe,
      sunrise: formatTime(sunriseStr),
      sunset: formatTime(sunsetStr),
    };
  } catch (error) {
    console.error('Error fetching live weather:', error);
    return null;
  }
}
