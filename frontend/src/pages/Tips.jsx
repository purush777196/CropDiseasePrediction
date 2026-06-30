import { motion } from 'framer-motion';
import { FaLeaf } from 'react-icons/fa';
import { cropTips } from '../data/dashboard';
import { useLanguage } from '../context/LanguageContext';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay },
});

export default function TipsPage() {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <motion.section
        {...fadeUp(0)}
        className="surface-card rounded-[36px] p-6 sm:p-8"
      >
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#2E7D32]">
          {t('tips')}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
          {t('expertFarmingTips')}
        </h1>
      </motion.section>

      <section className="grid gap-4 md:grid-cols-2">
        {cropTips.map((tip, index) => (
          <motion.div
            key={index}
            {...fadeUp(0.05 + index * 0.05)}
            whileHover={{ y: -4, boxShadow: 'var(--shadow-lift)' }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="surface-card rounded-[30px] p-5"
          >
            <div className="flex items-start gap-4">
              <div className="mt-1 rounded-2xl bg-[#2E7D32]/10 p-3 text-[#2E7D32]">
                <FaLeaf className="h-5 w-5" />
              </div>
              <div>
                {/* Translating the static tip titles/details from dashboard.js */}
                <h3 className="text-lg font-bold text-slate-900">
                  {t(tip.title) !== tip.title ? t(tip.title) : tip.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {t(tip.detail) !== tip.detail ? t(tip.detail) : tip.detail}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </section>
    </div>
  );
}
