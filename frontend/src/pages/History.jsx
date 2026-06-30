import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiTrash2, FiCalendar, FiTarget, FiAlertTriangle, FiSearch, FiDownload } from 'react-icons/fi';
import { useLanguage } from '../context/LanguageContext';
import { fetchHistory, deleteHistoryScan } from '../utils/api';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } },
  transition: { duration: 0.45, delay },
});

export default function HistoryPage() {
  const { t } = useLanguage();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All'); // All, Healthy, Diseased

  useEffect(() => {
    let mounted = true;
    const loadHistory = async () => {
      try {
        const data = await fetchHistory();
        if (mounted) {
          // Backend might return an array directly or an object with { scans: [] }
          setHistory(Array.isArray(data) ? data : data.scans || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadHistory();
    return () => { mounted = false; };
  }, []);

  const handleDelete = async (id) => {
    try {
      await deleteHistoryScan(id);
      setHistory(h => h.filter(item => item._id !== id && item.id !== id));
    } catch (err) {
      console.error("Failed to delete", err);
    }
  };

  const filteredHistory = useMemo(() => {
    return history.filter(scan => {
      const q = query.toLowerCase();
      const crop = (scan.crop || '').toLowerCase();
      const disease = (scan.disease || '').toLowerCase();
      
      const matchesSearch = crop.includes(q) || disease.includes(q);
      
      const isHealthy = scan.disease?.toLowerCase() === 'healthy' || scan.status === 'healthy';
      const matchesFilter = filter === 'All' 
        ? true 
        : filter === 'Healthy' 
          ? isHealthy 
          : !isHealthy;

      return matchesSearch && matchesFilter;
    });
  }, [history, query, filter]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <motion.section
        {...fadeUp(0)}
        className="surface-card rounded-[36px] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#2E7D32]">
            {t('history')}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            {t('historyHeaderTitle') || 'My Scans'}
          </h1>
        </div>
        <button
          onClick={handlePrint}
          className="btn-primary flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold no-print"
        >
          <FiDownload className="h-5 w-5" />
          Download PDF
        </button>
      </motion.section>

      {history.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-[1fr_240px] no-print">
          <label className="surface-card flex items-center gap-3 rounded-[var(--radius-card)] px-5 py-4">
            <FiSearch className="h-5 w-5 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by crop or disease..."
              className="w-full border-0 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />
          </label>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="surface-card rounded-[var(--radius-card)] border-0 px-5 py-4 text-sm font-semibold text-slate-700 outline-none"
          >
            <option value="All">All Scans</option>
            <option value="Healthy">Healthy</option>
            <option value="Diseased">Diseased</option>
          </select>
        </div>
      )}

      {loading ? (
        <div className="flex h-[50vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#2E7D32]/20 border-t-[#2E7D32]" />
        </div>
      ) : history.length === 0 ? (
        <motion.div
          {...fadeUp(0.1)}
          className="flex flex-col items-center justify-center rounded-[36px] border-2 border-dashed border-emerald-100 bg-white/50 py-24"
        >
          <div className="mb-4 rounded-full bg-emerald-50 p-4 text-[#2E7D32]">
            <FiTarget className="h-8 w-8" />
          </div>
          <p className="text-lg font-medium text-slate-500">{t('noHistory')}</p>
        </motion.div>
      ) : filteredHistory.length === 0 ? (
        <div className="py-12 text-center text-slate-500">No scans match your search.</div>
      ) : (
        <div className="grid gap-4 print-container">
          <AnimatePresence>
            {filteredHistory.map((scan, index) => {
              const date = new Date(scan.createdAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              });

              const isHealthy = scan.disease?.toLowerCase() === 'healthy' || scan.status === 'healthy';
              const imgUrl = scan.imagePath ? `http://localhost:5000${scan.imagePath}` : null;
              const scanId = scan._id || scan.id;

              return (
                <motion.div
                  key={scanId}
                  layout
                  {...fadeUp(index * 0.05)}
                  className="surface-card flex flex-col gap-4 rounded-[30px] p-5 sm:flex-row sm:items-center sm:p-6 print-item"
                >
                  {imgUrl ? (
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl shadow-sm border border-slate-100">
                      <img src={imgUrl} alt={scan.crop} className="h-full w-full object-cover" />
                    </div>
                  ) : (
                    <div
                      className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${
                        isHealthy
                          ? 'bg-emerald-100 text-[#1F5E28]'
                          : 'bg-rose-100 text-rose-600'
                      }`}
                    >
                      {isHealthy ? (
                        <FiTarget className="h-7 w-7" />
                      ) : (
                        <FiAlertTriangle className="h-7 w-7" />
                      )}
                    </div>
                  )}
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      <h3 className="truncate text-xl font-bold text-slate-900">
                        {t(scan.crop) || scan.crop}
                      </h3>
                      <span
                        className={`rounded-full px-3 py-1 text-[0.65rem] font-bold uppercase tracking-wider ${
                          isHealthy
                            ? 'bg-emerald-100 text-[#1F5E28]'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {isHealthy ? t('healthy') : t('diseased')}
                      </span>
                    </div>
                    
                    <p className="mt-1 truncate font-medium text-slate-600">
                      {t(scan.disease) || scan.disease}
                      {!isHealthy && scan.details?.scientificName && (
                        <span className="ml-2 text-sm text-slate-400">
                          ({scan.details.scientificName})
                        </span>
                      )}
                    </p>
                    
                    <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                      <div className="flex items-center gap-1.5 font-medium text-slate-500">
                        <FiCalendar className="h-4 w-4 text-emerald-600" />
                        {date}
                      </div>
                      <div className="flex items-center gap-1.5 font-medium text-slate-500">
                        <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        {scan.confidence}% {t('confidence')}
                      </div>
                      {!isHealthy && scan.details?.severity && (
                        <div className="flex items-center gap-1.5 font-medium text-rose-600">
                          <div className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                          {t('severity')}: {scan.details.severity}
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(scanId)}
                    className="group ml-auto flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-50 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 no-print"
                    aria-label={t('delete')}
                  >
                    <FiTrash2 className="h-5 w-5 transition-transform group-hover:scale-110" />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
