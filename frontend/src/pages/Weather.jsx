import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  FiSun,
  FiDroplet,
  FiWind,
  FiCloudRain,
  FiSunrise,
  FiSunset,
  FiShield,
  FiMapPin,
  FiRefreshCw
} from 'react-icons/fi';
import { weatherForecast, weatherSummary as defaultWeatherSummary } from '../data/dashboard';
import { useCropData } from '../context/CropDataContext';
import { fetchWeather } from '../utils/api';
import { useLanguage } from '../context/LanguageContext';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay },
});

function StatCard({ icon: Icon, label, value, unit, tone = 'emerald' }) {
  const colors = tone === 'blue' ? 'bg-sky-100 text-sky-600' : 'bg-emerald-100 text-[#1F5E28]';
  return (
    <motion.div
      layout
      whileHover={{ y: -4, boxShadow: 'var(--shadow-lift)' }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      className="surface-card rounded-[var(--radius-card)] p-5"
    >
      <div className={`mb-4 inline-flex rounded-2xl p-3 ${colors}`}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
        {label}
      </p>
      <p className="mt-2 text-3xl font-extrabold text-slate-900">
        {value}
        <span className="ml-1 text-base font-semibold text-slate-500">{unit}</span>
      </p>
    </motion.div>
  );
}

export default function WeatherPage() {
  const { location, fetchLocation } = useCropData();
  const { t, language } = useLanguage();
  const [liveWeather, setLiveWeather] = useState(null);
  const [fetchingWeather, setFetchingWeather] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    
    setFetchingWeather(true);
    const lat = location.latitude || 16.3067;
    const lon = location.longitude || 80.4365;
    
    fetchWeather(lat, lon, language).then((data) => {
      if (mounted && data && !data.error) {
        // Map backend data to frontend shape
        const spraySafe = data.wind < 15 && data.rain_chance < 30;
        setLiveWeather({
          temperature: data.temperature,
          humidity: data.humidity,
          rainChance: data.rain_chance,
          windSpeed: data.wind,
          spraySafe: spraySafe,
          sunrise: data.sunrise || '--:--',
          sunset: data.sunset || '--:--',
          location: data.location,
          forecast: data.forecast, // Ensure we store the forecast array
        });
      }
      if (mounted) setFetchingWeather(false);
    }).catch(err => {
      console.error(err);
      if (mounted) {
        setError(err.response?.data?.error || 'Failed to fetch weather data.');
        setFetchingWeather(false);
      }
    });

    return () => { mounted = false; };
  }, [language, location.latitude, location.longitude]);

  const currentSummary = liveWeather || defaultWeatherSummary;
  const displayLocation = liveWeather?.location || (location.district || location.state 
    ? `${location.district ? location.district + ', ' : ''}${location.state}`
    : defaultWeatherSummary.location);

  return (
    <div className="space-y-6">
      <motion.section
        {...fadeUp(0)}
        className="surface-card rounded-[36px] p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#2E7D32]">
              {t('weather')}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
              {t('weatherHeaderTitle')}
            </h1>
            <p className="mt-2 text-slate-600 flex items-center gap-2">
              <FiMapPin /> {displayLocation}
            </p>
          </div>
          <button
            type="button"
            onClick={fetchLocation}
            disabled={location.loading || fetchingWeather}
            className="btn-secondary flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold disabled:opacity-50"
          >
            {location.loading || fetchingWeather ? (
              <FiRefreshCw className="animate-spin" />
            ) : (
              <FiMapPin />
            )}
            {t('useMyLocation')}
          </button>
        </div>
        {(location.error || error) && (
          <p className="mt-4 text-sm font-semibold text-rose-600">
            {location.error || error}
          </p>
        )}
      </motion.section>

      <motion.section
        {...fadeUp(0.05)}
        className="surface-card overflow-hidden rounded-[36px] p-6 text-white shadow-[0_24px_70px_rgba(46,125,50,0.18)]"
        style={{ background: 'linear-gradient(135deg, #2E7D32, #4CAF50 55%, #81C784)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="text-sm font-medium text-white/80">{t('currentConditions')}</p>
            <h2 className="mt-2 text-6xl font-extrabold">
              {currentSummary.temperature}°C
            </h2>
            <p className="mt-2 text-white/85">
              {t('spraySafeIndicator')}{' '}
              {currentSummary.spraySafe
                ? t('safeNow')
                : t('waitCalmer')}
            </p>
          </div>
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="rounded-full bg-white/18 p-6 backdrop-blur-sm"
          >
            <FiSun className="h-16 w-16" />
          </motion.div>
        </div>
      </motion.section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={FiDroplet} label={t('humidity')} value={currentSummary.humidity} unit="%" />
        <StatCard icon={FiCloudRain} label={t('rainChance')} value={currentSummary.rainChance} unit="%" tone="blue" />
        <StatCard icon={FiWind} label={t('windSpeed')} value={currentSummary.windSpeed} unit="km/h" />
        <StatCard icon={FiShield} label={t('spraySafe')} value={currentSummary.spraySafe ? t('yes') : t('no')} unit="" tone="blue" />
        <StatCard icon={FiSunrise} label={t('sunrise')} value={currentSummary.sunrise} unit="" />
        <StatCard icon={FiSunset} label={t('sunset')} value={currentSummary.sunset} unit="" />
      </section>

      <motion.section
        {...fadeUp(0.1)}
        className="surface-card rounded-[36px] p-6"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">{t('sevenDayForecast')}</h2>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-[#1F5E28]">
            {t('updatedForFarmPlanning')}
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
          {(currentSummary.forecast || weatherForecast).map((day, index) => (
            <motion.div
              key={day.day + index}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.12 + index * 0.05 }}
              whileHover={{ y: -4, boxShadow: 'var(--shadow-lift)' }}
              className="rounded-[24px] border border-emerald-100 bg-white/80 p-4 text-center shadow-sm transition-colors"
            >
              <p className="text-sm font-semibold text-slate-700">{day.day}</p>
              <div className="my-3 text-3xl">{day.icon}</div>
              <p className="text-xl font-extrabold text-slate-900">{day.temp}°</p>
              <p className="mt-2 text-xs font-semibold text-sky-600">
                {t('rain')} {day.rain}%
              </p>
            </motion.div>
          ))}
        </div>
      </motion.section>
    </div>
  );
}
