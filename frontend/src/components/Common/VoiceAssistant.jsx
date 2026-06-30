import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const langMap = {
  en: 'en-US',
  hi: 'hi-IN',
  te: 'te-IN',
  ta: 'ta-IN',
  kn: 'kn-IN',
  bn: 'bn-IN',
  mr: 'mr-IN',
};

export default function VoiceAssistant() {
  const { t, lang } = useLanguage();
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [supported, setSupported] = useState(true);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = langMap[lang] || 'en-US';

    recognition.onresult = (event) => {
      const text = Array.from(event.results)
        .map(r => r[0].transcript)
        .join('');
      setTranscript(text);
    };

    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);

    recognitionRef.current = recognition;
  }, [lang]);

  const toggleListening = () => {
    if (!supported) return;
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
    } else {
      setTranscript('');
      recognitionRef.current.lang = langMap[lang] || 'en-US';
      recognitionRef.current?.start();
      setListening(true);
    }
  };

  if (!supported) return null;

  return (
    <>
      {/* Floating mic button */}
      <motion.button
        onClick={toggleListening}
        className={`fixed bottom-6 left-6 w-14 h-14 rounded-2xl shadow-xl flex items-center justify-center z-50 transition-all duration-300
          ${listening
            ? 'bg-danger shadow-danger/30 scale-110'
            : 'bg-gradient-to-br from-purple-500 to-pink-500 shadow-purple-500/30 hover:scale-110'
          }`}
      >
        {listening ? <MicOff className="w-6 h-6 text-white" /> : <Mic className="w-6 h-6 text-white" />}
        {listening && (
          <span className="absolute inset-0 rounded-2xl bg-danger/30 animate-ping" />
        )}
      </motion.button>

      {/* Voice overlay */}
      <AnimatePresence>
        {listening && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-24 left-6 w-72 rounded-[var(--radius-card)] bg-card dark:bg-card-dark border border-border dark:border-border-dark shadow-2xl p-5 z-50"
          >
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-semibold text-text dark:text-text-dark">
                🎤 {t('speakQuestion')}
              </p>
              <button onClick={toggleListening} className="text-text-muted hover:text-danger">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Waveform */}
            <div className="flex items-center justify-center gap-1 h-10 mb-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className="w-1 bg-primary dark:bg-accent rounded-full"
                  style={{
                    animation: `waveform 0.6s ease-in-out ${i * 0.05}s infinite`,
                    height: '4px',
                  }}
                />
              ))}
            </div>

            {transcript && (
              <p className="text-sm text-text dark:text-text-dark bg-primary/5 dark:bg-accent/10 rounded-xl p-3">
                "{transcript}"
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
