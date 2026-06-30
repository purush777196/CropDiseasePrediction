import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FiChevronDown, FiMenu, FiX, FiMapPin } from 'react-icons/fi';
import { FaLeaf, FaUserCircle } from 'react-icons/fa';
import { useLanguage } from '../../context/LanguageContext';
import { useCropData } from '../../context/CropDataContext';
import { useAuth } from '../../context/AuthContext';
import { navigationItems } from '../../data/dashboard';

export default function Header() {
  const { lang, changeLang, LANGUAGES, t } = useLanguage();
  const { location } = useCropData();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/60 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-[1600px] items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2E7D32] to-[#81C784] text-white shadow-[0_18px_40px_rgba(46,125,50,0.28)]">
            <FaLeaf className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="text-[1.05rem] font-bold tracking-tight text-[#17361b]">CropGuard AI</div>
            <div className="text-xs font-medium text-slate-500">Smart Disease Detection</div>
          </div>
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-1 lg:flex">
          {navigationItems.map((item) => {
            const tKey = item.label === 'Market Prices' ? 'marketPrices' : item.label.toLowerCase();
            return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                [
                  'rounded-full px-4 py-2 text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-[#2E7D32]/10 text-[#1F5E28] shadow-sm'
                    : 'text-slate-600 hover:bg-[#EAF7EA] hover:text-[#1F5E28]',
                ].join(' ')
              }
            >
              {t(tKey)}
            </NavLink>
          )})}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setLanguageOpen((current) => !current)}
              className="flex items-center gap-2 rounded-full border border-emerald-100 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-[0_10px_24px_rgba(15,23,42,0.06)] transition hover:border-emerald-200 hover:bg-emerald-50"
              aria-haspopup="listbox"
              aria-expanded={languageOpen}
            >
              {LANGUAGES.find((entry) => entry.code === lang)?.native || 'English'}
              <FiChevronDown className="h-4 w-4" />
            </button>
            <AnimatePresence>
              {languageOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  className="absolute right-0 mt-2 w-56 overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.14)]"
                >
                  {LANGUAGES.map((entry) => (
                    <button
                      key={entry.code}
                      type="button"
                      onClick={() => {
                        changeLang(entry.code);
                        setLanguageOpen(false);
                      }}
                      className={`flex w-full items-center justify-between px-4 py-3 text-left text-sm transition hover:bg-emerald-50 ${lang === entry.code ? 'bg-emerald-50 font-semibold text-[#1F5E28]' : 'text-slate-600'}`}
                    >
                      <span>{entry.native}</span>
                      <span className="text-xs text-slate-400">{entry.label}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {location.state && (
            <div className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 md:flex" title={`${location.district ? location.district + ', ' : ''}${location.state}`}>
              <FiMapPin className="h-3.5 w-3.5" />
              {location.state}
            </div>
          )}

          {user ? (
            <Link
              to="/profile"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#2E7D32] to-[#4CAF50] text-white shadow-[0_14px_30px_rgba(46,125,50,0.28)] transition-transform hover:scale-105 font-bold"
              aria-label="Open profile"
            >
              {user.name ? user.name.charAt(0).toUpperCase() : <FaUserCircle className="h-6 w-6" />}
            </Link>
          ) : (
            <Link
              to="/login"
              className="flex items-center justify-center rounded-full bg-gradient-to-br from-[#2E7D32] to-[#4CAF50] px-4 py-2 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(46,125,50,0.28)] transition hover:scale-105"
            >
              Login
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((current) => !current)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-emerald-100 bg-white text-slate-700 shadow-[0_10px_24px_rgba(15,23,42,0.06)] transition hover:bg-emerald-50 lg:hidden"
            aria-label="Toggle menu"
          >
            {menuOpen ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-emerald-100 bg-white/95 lg:hidden"
          >
            <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-2 px-4 py-4 sm:px-6 lg:px-8">
              {navigationItems.map((item) => {
                const tKey = item.label === 'Market Prices' ? 'marketPrices' : item.label.toLowerCase();
                return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    [
                      'rounded-2xl px-4 py-3 text-sm font-medium transition-all',
                      isActive ? 'bg-[#2E7D32]/10 text-[#1F5E28]' : 'text-slate-600 hover:bg-emerald-50',
                    ].join(' ')
                  }
                >
                  {t(tKey)}
                </NavLink>
              )})}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
