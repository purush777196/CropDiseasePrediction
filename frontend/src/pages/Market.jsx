import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiSearch,
  FiMapPin,
  FiTrendingUp,
  FiTrendingDown,
  FiMinus,
  FiRefreshCw
} from 'react-icons/fi';
import { marketPrices as defaultMarketPrices } from '../data/dashboard';
import { useCropData } from '../context/CropDataContext';
import { useLanguage } from '../context/LanguageContext';
import { fetchMarketPrices } from '../utils/api';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay },
});

export default function MarketPage() {
  const { location, fetchLocation } = useCropData();
  const { t, language } = useLanguage();
  const [query, setQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('All');
  const [marketData, setMarketData] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetchMarketPrices(language).then(data => {
      if (mounted) {
        if (data && data.prices) {
          // Map backend 'location' to 'district' for our UI logic, and calculate 'previous'
          const mapped = data.prices.map(p => ({
            ...p,
            district: p.location,
            state: p.state || 'All',
            previous: p.price - (p.change || 0)
          }));
          setMarketData(mapped);
        } else {
          setMarketData(defaultMarketPrices);
        }
        setLoading(false);
      }
    }).catch(err => {
      console.error(err);
      if (mounted) {
        setMarketData(defaultMarketPrices); // fallback to demo data if error
        setLoading(false);
      }
    });
    return () => { mounted = false; };
  }, [language]);

  const states = useMemo(
    () => ['All', ...new Set(marketData.map((item) => item.state))],
    [marketData]
  );

  useEffect(() => {
    if (location.state && states.includes(location.state)) {
      setStateFilter(location.state);
    }
  }, [location.state, states]);

  const filtered = useMemo(() => {
    const list = marketData.filter((item) => {
      const matchesQuery =
        (item.crop && item.crop.toLowerCase().includes(query.toLowerCase())) ||
        (item.district && item.district.toLowerCase().includes(query.toLowerCase()));
      const matchesState = stateFilter === 'All' || item.state === stateFilter;
      return matchesQuery && matchesState;
    });

    if (location.district) {
      list.sort((a, b) => {
        const aMatch = (a.district || '').toLowerCase() === location.district.toLowerCase() ? 1 : 0;
        const bMatch = (b.district || '').toLowerCase() === location.district.toLowerCase() ? 1 : 0;
        return bMatch - aMatch;
      });
    }

    return list;
  }, [query, stateFilter, location.district, marketData]);

  return (
    <div className="space-y-6">
      <motion.section
        {...fadeUp(0)}
        className="surface-card rounded-[36px] p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#2E7D32]">
              {t('marketPrices')}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
              {t('marketHeaderTitle')}
            </h1>
            {location.district && location.state && (
              <p className="mt-2 text-sm font-medium text-emerald-700 flex items-center gap-2">
                <FiMapPin /> {t('showingNearestTo')} {location.district}, {location.state}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={fetchLocation}
            disabled={location.loading}
            className="btn-secondary flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold disabled:opacity-50"
          >
            {location.loading ? (
              <FiRefreshCw className="animate-spin" />
            ) : (
              <FiMapPin />
            )}
            {t('nearestToMe')}
          </button>
        </div>
        {location.error && (
          <p className="mt-4 text-sm font-semibold text-rose-600">{location.error}</p>
        )}
      </motion.section>

      <div className="grid gap-4 lg:grid-cols-[1fr_240px]">
        <label className="surface-card flex items-center gap-3 rounded-[var(--radius-card)] px-5 py-4">
          <FiSearch className="h-5 w-5 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchCropDistrict')}
            className="w-full border-0 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
          />
        </label>
        <select
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value)}
          className="surface-card rounded-[var(--radius-card)] border-0 px-5 py-4 text-sm font-semibold text-slate-700 outline-none"
        >
          {states.map((state) => (
            <option key={state} value={state}>
              {state}
            </option>
          ))}
        </select>
      </div>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence>
          {loading ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="col-span-full flex h-[40vh] items-center justify-center"
            >
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#2E7D32]/20 border-t-[#2E7D32]" />
            </motion.div>
          ) : filtered.length > 0 ? (
            filtered.map((item, index) => {
              const diff = item.price - item.previous;
              const trend = diff > 0 ? 'up' : diff < 0 ? 'down' : 'steady';
              const isNearest = item.district.toLowerCase() === location.district?.toLowerCase();

              return (
                <motion.div
                  key={`${item.crop}-${item.district}`}
                  layout
                  {...fadeUp(0.05 + index * 0.04)}
                  whileHover={{ y: -4, boxShadow: 'var(--shadow-lift)' }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  className={`surface-card rounded-[30px] p-5 ${isNearest ? 'ring-2 ring-emerald-400 bg-emerald-50/50' : ''}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl font-bold text-slate-900">{t(item.crop) || item.crop}</h2>
                        {isNearest && (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[0.65rem] font-bold text-emerald-700">{t('nearest')}</span>
                        )}
                      </div>
                      <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                        <FiMapPin className="h-4 w-4" /> {item.district}, {item.state}
                      </p>
                    </div>
                    <div
                      className={`rounded-2xl px-3 py-2 text-xs font-semibold ${
                        trend === 'up'
                          ? 'bg-emerald-100 text-emerald-700'
                          : trend === 'down'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {trend === 'up' ? (
                        <FiTrendingUp className="mr-1 inline-block" />
                      ) : trend === 'down' ? (
                        <FiTrendingDown className="mr-1 inline-block" />
                      ) : (
                        <FiMinus className="mr-1 inline-block" />
                      )}
                      {diff > 0 ? '+' : ''}
                      {diff}
                    </div>
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-white/80 p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                        {t('todaysPrice')}
                      </p>
                      <p className="mt-2 text-2xl font-extrabold text-slate-900">
                        ₹{item.price.toLocaleString()}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white/80 p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                        {t('yesterday')}
                      </p>
                      <p className="mt-2 text-2xl font-extrabold text-slate-900">
                        ₹{item.previous.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-[#1F5E28]">
                    {t('priceTrend')} {' '}
                    {trend === 'up'
                      ? t('rising')
                      : trend === 'down'
                        ? t('falling')
                        : t('stable')}
                  </div>
                </motion.div>
              );
            })
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="col-span-full py-12 text-center text-slate-500"
            >
              {t('noMarketPrices')}
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  );
}
