import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay },
});

export default function ContactPage() {
  const { t } = useLanguage();
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => setSent(false), 3000);
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div {...fadeUp(0)} className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold font-[var(--font-heading)] text-text dark:text-text-dark mb-3">
            {t('contact')}
          </h1>
          <p className="text-text-muted dark:text-text-muted-dark">We'd love to hear from you</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Contact Info */}
          <motion.div {...fadeUp(0.1)} className="space-y-6">
            {[
              { icon: Mail, label: 'Email', value: 'support@cropguard.ai' },
              { icon: Phone, label: 'Phone', value: '+91 9876 543 210' },
              { icon: MapPin, label: 'Address', value: 'Guntur, Andhra Pradesh, India' },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 dark:bg-accent/10 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-primary dark:text-accent" />
                </div>
                <div>
                  <p className="text-sm text-text-muted dark:text-text-muted-dark">{label}</p>
                  <p className="font-medium text-text dark:text-text-dark">{value}</p>
                </div>
              </div>
            ))}
          </motion.div>

          {/* Contact Form */}
          <motion.form {...fadeUp(0.2)} onSubmit={handleSubmit} className="rounded-[var(--radius-card)] bg-card dark:bg-card-dark border border-border/50 dark:border-border-dark/50 shadow-[var(--shadow-card)] p-6 space-y-4">
            <input
              type="text"
              placeholder="Your Name"
              required
              className="w-full px-4 py-3 rounded-2xl bg-surface dark:bg-surface-dark border border-border dark:border-border-dark text-text dark:text-text-dark placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            <input
              type="email"
              placeholder="Your Email"
              required
              className="w-full px-4 py-3 rounded-2xl bg-surface dark:bg-surface-dark border border-border dark:border-border-dark text-text dark:text-text-dark placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            <textarea
              placeholder="Your Message"
              rows={4}
              required
              className="w-full px-4 py-3 rounded-2xl bg-surface dark:bg-surface-dark border border-border dark:border-border-dark text-text dark:text-text-dark placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
            />
            <button
              type="submit"
              className="btn-ripple w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl gradient-primary text-white font-semibold shadow-lg hover:scale-[1.02] transition-all"
            >
              <Send className="w-5 h-5" />
              {sent ? '✓ Message Sent!' : 'Send Message'}
            </button>
          </motion.form>
        </div>
      </div>
    </div>
  );
}
