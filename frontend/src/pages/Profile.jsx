import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiLogOut, FiMoon, FiBell, FiChevronRight } from 'react-icons/fi';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay },
});

export default function ProfilePage() {
  const { lang, changeLang, LANGUAGES, t } = useLanguage();
  const { user, logout } = useAuth();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  return (
    <div className="space-y-6">
      <motion.section
        {...fadeUp(0)}
        className="surface-card rounded-[36px] p-6 sm:p-8"
      >
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#2E7D32]">
          {t('profile')}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
          {t('farmerProfile')}
        </h1>
      </motion.section>

      <div className="grid gap-6 lg:grid-cols-3">
        <motion.div
          {...fadeUp(0.05)}
          className="surface-card rounded-[36px] p-8 text-center lg:col-span-1"
        >
          <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-[32px] bg-gradient-to-br from-[#2E7D32] to-[#4CAF50] text-4xl font-bold text-white shadow-[0_24px_50px_rgba(46,125,50,0.25)]">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <h2 className="mt-6 text-2xl font-extrabold text-slate-900">
            {user?.name || 'Farmer'}
          </h2>
          <p className="mt-1 font-medium text-slate-500">{user?.email || user?.phone}</p>
          <p className="mt-1 text-sm font-semibold text-emerald-600">
            Authenticated User
          </p>
        </motion.div>

        <motion.div
          {...fadeUp(0.1)}
          className="surface-card rounded-[36px] p-6 lg:col-span-2 sm:p-8"
        >
          <h3 className="mb-6 text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
            {t('settings')}
          </h3>
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-slate-50/50 p-4 transition-colors hover:bg-slate-50">
              <div>
                <p className="font-bold text-slate-900">{t('language')}</p>
                <p className="text-sm font-medium text-slate-500">
                  Select your preferred language
                </p>
              </div>
              <select
                value={lang}
                onChange={(e) => changeLang(e.target.value)}
                className="rounded-2xl border-0 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm outline-none ring-1 ring-slate-200 focus:ring-2 focus:ring-[#2E7D32]"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.native}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-slate-50/50 p-4 transition-colors hover:bg-slate-50">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
                  <FiMoon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-bold text-slate-900">{t('darkMode')}</p>
                  <p className="text-sm font-medium text-slate-500">
                    Switch to a dark theme
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="relative inline-flex h-7 w-14 items-center rounded-full bg-slate-200 transition-colors"
              >
                <span className="inline-block h-5 w-5 translate-x-1 rounded-full bg-white shadow-sm transition-transform" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-slate-50/50 p-4 transition-colors hover:bg-slate-50">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
                  <FiBell className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-bold text-slate-900">{t('notifications')}</p>
                  <p className="text-sm font-medium text-slate-500">
                    Weather and market alerts
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setNotificationsEnabled(!notificationsEnabled)
                }
                className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors ${
                  notificationsEnabled ? 'bg-[#2E7D32]' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                    notificationsEnabled ? 'translate-x-8' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-slate-100">
            <button
              type="button"
              onClick={logout}
              className="flex w-full items-center justify-between rounded-[24px] bg-rose-50 p-5 font-bold text-rose-600 transition-colors hover:bg-rose-100"
            >
              <div className="flex items-center gap-3">
                <FiLogOut className="h-5 w-5" />
                {t('logout')}
              </div>
              <FiChevronRight className="h-5 w-5" />
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
