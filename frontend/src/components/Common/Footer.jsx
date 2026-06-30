import { Link } from 'react-router-dom';
import { Leaf, ExternalLink, Share2, Globe, Mail } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-card dark:bg-card-dark border-t border-border dark:border-border-dark mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold font-[var(--font-heading)] text-primary dark:text-accent">
                {t('appName')}
              </span>
            </div>
            <p className="text-sm text-text-muted dark:text-text-muted-dark leading-relaxed">
              AI-powered crop disease detection for smarter farming. Protecting harvests with technology.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-text dark:text-text-dark mb-4 uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2">
              {[
                { to: '/', label: t('home') },
                { to: '/scan', label: t('diseaseDetection') },
                { to: '/weather', label: t('weather') },
                { to: '/market', label: t('marketPrices') },
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="text-sm text-text-muted dark:text-text-muted-dark hover:text-primary dark:hover:text-accent transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-sm font-semibold text-text dark:text-text-dark mb-4 uppercase tracking-wider">Support</h4>
            <ul className="space-y-2">
              {[
                { to: '/about', label: t('about') },
                { to: '/contact', label: t('contact') },
                { to: '#', label: t('privacyPolicy') },
                { to: '#', label: t('terms') },
              ].map(({ to, label }) => (
                <li key={label}>
                  <Link to={to} className="text-sm text-text-muted dark:text-text-muted-dark hover:text-primary dark:hover:text-accent transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="text-sm font-semibold text-text dark:text-text-dark mb-4 uppercase tracking-wider">Connect</h4>
            <div className="flex gap-3">
              {[
                { icon: ExternalLink, href: '#' },
                { icon: Share2, href: '#' },
                { icon: Globe, href: '#' },
                { icon: Mail, href: '#' },
              ].map(({ icon: Icon, href }, i) => (
                <a
                  key={i}
                  href={href}
                  className="w-10 h-10 rounded-xl bg-primary/5 dark:bg-accent/10 flex items-center justify-center text-text-muted dark:text-text-muted-dark hover:bg-primary hover:text-white dark:hover:bg-accent dark:hover:text-card-dark transition-all duration-200"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border/50 dark:border-border-dark/50 text-center">
          <p className="text-xs text-text-muted dark:text-text-muted-dark">
            © {new Date().getFullYear()} {t('appName')}. {t('allRightsReserved')}
          </p>
        </div>
      </div>
    </footer>
  );
}
