import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiCloud, FiTrendingUp, FiBookOpen, FiClock } from 'react-icons/fi';
import { quickActions } from '../../data/dashboard';
import { useLanguage } from '../../context/LanguageContext';

const iconMap = {
  weather: FiCloud,
  market: FiTrendingUp,
  tips: FiBookOpen,
  history: FiClock,
};

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay },
});

export default function QuickActions() {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col gap-4">
      {quickActions.map((action, i) => {
        const Icon = iconMap[action.key];
        // For tone colors
        const bgColors = {
          blue: 'bg-sky-50 hover:bg-sky-100',
          green: 'bg-emerald-50 hover:bg-emerald-100',
          orange: 'bg-amber-50 hover:bg-amber-100',
          purple: 'bg-purple-50 hover:bg-purple-100',
        };
        const iconColors = {
          blue: 'bg-sky-100 text-sky-600',
          green: 'bg-emerald-100 text-[#1F5E28]',
          orange: 'bg-amber-100 text-amber-600',
          purple: 'bg-purple-100 text-purple-600',
        };

        const tTitle = action.key === 'market' ? 'marketPrices' : action.key === 'weather' ? 'weatherToday' : action.key === 'tips' ? 'cropTips' : 'myHistory';
        const tSubtitle = action.key === 'weather' ? 'checkSprayConditions' : action.key === 'market' ? 'checkCropPrices' : action.key === 'tips' ? 'expertFarmingTips' : 'viewPastScans';

        return (
          <Link key={action.key} to={action.to} className="block outline-none">
            <motion.div
              layout
              {...fadeUp(i * 0.05)}
              whileHover={{ scale: 1.02, x: 4 }}
              whileTap={{ scale: 0.98 }}
              className={`group flex items-center gap-4 rounded-[24px] p-4 transition-colors ${bgColors[action.tone]}`}
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-transform group-hover:scale-110 ${iconColors[action.tone]}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 transition-colors group-hover:text-slate-950">
                  {t(tTitle)}
                </h3>
                <p className="text-xs font-medium text-slate-500">
                  {t(tSubtitle)}
                </p>
              </div>
            </motion.div>
          </Link>
        );
      })}
    </div>
  );
}
