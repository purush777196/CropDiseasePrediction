import { motion } from 'framer-motion';
import { FiSun } from 'react-icons/fi';
import farmerImg from '../../assets/images/farmer.png';
import { useLanguage } from '../../context/LanguageContext';

export default function FarmerTip() {
  const { t } = useLanguage();

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.15 }}
      className="space-y-5"
    >
      {/* Farmer image */}
      <div className="overflow-hidden rounded-[var(--radius-card)] shadow-[var(--shadow-soft)]">
        <img
          src={farmerImg}
          alt="Friendly Indian farmer in a green crop field"
          className="h-auto w-full object-cover"
          loading="lazy"
        />
      </div>

      {/* Floating tip card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.35 }}
        className="surface-card rounded-[var(--radius-card)] p-5"
      >
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
            <FiSun className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">{t('tips')}</h3>
        </div>
        <p className="text-sm leading-relaxed text-slate-600">
          {t('takePhotoDesc')}
        </p>
      </motion.div>
    </motion.div>
  );
}
