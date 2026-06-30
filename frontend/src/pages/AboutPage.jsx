import { motion } from 'framer-motion';
import { Leaf, Target, Shield, Zap } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay },
});

const team = [
  { name: 'CropGuard Team', role: 'AI & Agriculture', icon: '🌿' },
  { name: 'ML Engineers', role: 'Model Development', icon: '🤖' },
  { name: 'Agri Scientists', role: 'Domain Expertise', icon: '🔬' },
];

export default function AboutPage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* About */}
        <motion.div {...fadeUp(0)} className="text-center mb-16">
          <div className="w-20 h-20 rounded-3xl gradient-primary flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Leaf className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold font-[var(--font-heading)] text-text dark:text-text-dark mb-4">
            About {t('appName')}
          </h1>
          <p className="text-lg text-text-muted dark:text-text-muted-dark max-w-2xl mx-auto leading-relaxed">
            CropGuard AI is an intelligent crop disease detection system powered by deep learning.
            Our mission is to help farmers identify plant diseases early, reduce crop losses, and
            improve agricultural productivity through accessible AI technology.
          </p>
        </motion.div>

        {/* Mission cards */}
        <div className="grid sm:grid-cols-3 gap-6 mb-16">
          {[
            { icon: Target, title: 'Our Mission', desc: 'Make AI-powered agriculture accessible to every farmer, regardless of location or resources.' },
            { icon: Shield, title: 'Accuracy', desc: '39+ disease classes detected with high confidence using state-of-the-art MobileNetV3 architecture.' },
            { icon: Zap, title: 'Speed', desc: 'Instant disease detection from a single photo. Results in under a second on any device.' },
          ].map((item, i) => (
            <motion.div key={item.title} {...fadeUp(0.1 + i * 0.1)} className="card-lift rounded-[var(--radius-card)] bg-card dark:bg-card-dark border border-border/50 dark:border-border-dark/50 shadow-[var(--shadow-card)] p-6 text-center">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 dark:bg-accent/10 flex items-center justify-center mx-auto mb-4">
                <item.icon className="w-7 h-7 text-primary dark:text-accent" />
              </div>
              <h3 className="font-semibold text-text dark:text-text-dark mb-2">{item.title}</h3>
              <p className="text-sm text-text-muted dark:text-text-muted-dark">{item.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Team */}
        <motion.div {...fadeUp(0.4)} className="mb-16">
          <h2 className="text-2xl font-bold font-[var(--font-heading)] text-text dark:text-text-dark mb-6 text-center">Our Team</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {team.map((member, i) => (
              <motion.div key={member.name} {...fadeUp(0.5 + i * 0.1)} className="rounded-[var(--radius-card)] bg-card dark:bg-card-dark border border-border/50 dark:border-border-dark/50 p-6 text-center">
                <span className="text-4xl mb-3 block">{member.icon}</span>
                <h4 className="font-semibold text-text dark:text-text-dark">{member.name}</h4>
                <p className="text-sm text-text-muted dark:text-text-muted-dark">{member.role}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
