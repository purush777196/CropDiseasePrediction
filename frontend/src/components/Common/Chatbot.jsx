import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const quickQuestions = [
  '🍂 Why are my leaves turning yellow?',
  '💊 What fertilizer should I use?',
  '🌧️ Can I spray today?',
  '💰 What is the price of rice?',
  '🐛 How to remove insects?',
];

const botResponses = {
  'yellow': '🍂 Yellow leaves can mean:\n\n1. Too much water - reduce watering\n2. Not enough nitrogen - add Urea\n3. Fungus - spray Mancozeb\n\nTake a photo in the Scan page for exact diagnosis!',
  'fertilizer': '🌱 Common fertilizers:\n\n• Urea - for leaf growth\n• DAP - for roots and flowers\n• MOP - for fruits\n• Vermicompost - natural option\n\nBest time: Early morning or evening',
  'spray': '🌧️ Check the Weather page for today\'s spray advice. Generally:\n\n✅ Spray when: No rain, low wind\n❌ Don\'t spray: Rainy, very hot, windy',
  'price': '💰 Check today\'s prices on the Market Prices page. Tap the 💰 icon in the menu.',
  'insect': '🐛 For insects, try:\n\n1. Neem oil spray (natural)\n2. Remove infected parts\n3. Use yellow sticky traps\n4. Spray recommended pesticide\n\nScan the leaf for exact advice!',
  'default': '👋 I can help you with:\n\n• Crop diseases\n• Fertilizers\n• Weather for spraying\n• Market prices\n• Pest control\n\nTry asking me anything!',
};

function getBotResponse(msg) {
  const lower = msg.toLowerCase();
  for (const [key, response] of Object.entries(botResponses)) {
    if (key !== 'default' && lower.includes(key)) return response;
  }
  return botResponses.default;
}

export default function Chatbot() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: t('chatGreeting') || 'Hello Farmer! 👋\nHow can I help you?' },
  ]);
  const [input, setInput] = useState('');
  const messagesEnd = useRef(null);

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (text) => {
    if (!text.trim()) return;
    setMessages(prev => [...prev, { role: 'user', text: text.trim() }]);
    setInput('');

    setTimeout(() => {
      setMessages(prev => [...prev, { role: 'bot', text: getBotResponse(text) }]);
    }, 500);
  };

  return (
    <>
      {/* Floating button - Big and obvious */}
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-6 right-6 w-16 h-16 rounded-2xl gradient-primary text-white shadow-xl shadow-primary/30 flex flex-col items-center justify-center hover:scale-110 transition-transform z-50 gap-0.5"
          >
            <span className="text-2xl">💬</span>
            <span className="text-[10px] font-bold">Help</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="fixed bottom-6 right-6 w-[360px] max-w-[calc(100vw-48px)] max-h-[520px] rounded-[var(--radius-card)] bg-card dark:bg-card-dark border border-border dark:border-border-dark shadow-2xl flex flex-col overflow-hidden z-50"
          >
            {/* Header */}
            <div className="gradient-primary p-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <span className="text-3xl">🌿</span>
                <div>
                  <p className="text-white font-bold text-base">Crop Helper</p>
                  <p className="text-white/70 text-sm">● Ask me anything</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="text-white/80 hover:text-white p-1">
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-base leading-relaxed whitespace-pre-line
                    ${msg.role === 'user'
                      ? 'gradient-primary text-white rounded-br-md'
                      : 'bg-primary/5 dark:bg-accent/10 text-text dark:text-text-dark rounded-bl-md'
                    }`}>
                    {msg.text}
                  </div>
                </motion.div>
              ))}
              <div ref={messagesEnd} />
            </div>

            {/* Quick questions */}
            {messages.length <= 2 && (
              <div className="px-3 pb-2 flex flex-wrap gap-1.5">
                {quickQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(q)}
                    className="text-sm px-3 py-2 rounded-xl bg-primary/5 dark:bg-accent/10 text-primary dark:text-accent hover:bg-primary/10 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="p-3 border-t border-border/30 dark:border-border-dark/30 shrink-0">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendMessage(input)}
                  placeholder="Type your question..."
                  className="flex-1 px-4 py-3 rounded-2xl bg-surface dark:bg-surface-dark border border-border dark:border-border-dark text-base text-text dark:text-text-dark placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
                <button
                  onClick={() => sendMessage(input)}
                  className="w-12 h-12 rounded-xl gradient-primary text-white flex items-center justify-center hover:scale-105 transition-transform"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
