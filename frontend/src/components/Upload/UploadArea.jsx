import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUploadCloud, FiCamera, FiX, FiImage } from 'react-icons/fi';
import { FaLeaf } from 'react-icons/fa';
import { useLanguage } from '../../context/LanguageContext';

export default function UploadArea({
  onFileSelected,
  onAnalyze,
  onReset,
  preview,
  loading,
  cameraSupported = true,
  onStartCamera,
}) {
  const fileInputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const { t } = useLanguage();

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) {
        onFileSelected(file);
      }
    },
    [onFileSelected]
  );

  const handleFileChange = useCallback(
    (e) => {
      const file = e.target.files[0];
      if (file) onFileSelected(file);
    },
    [onFileSelected]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.05 }}
      className="surface-card rounded-[var(--radius-card)] p-6 sm:p-8"
    >
      <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#2E7D32] to-[#81C784] shadow-[0_14px_40px_rgba(46,125,50,0.25)]">
        <FaLeaf className="h-8 w-8 text-white" />
      </div>

      <h1 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl">
        {t('heroTitle')}
      </h1>
      <p className="mx-auto mt-3 max-w-md text-center text-sm leading-relaxed text-slate-500">
        {t('heroSubtitle')}
      </p>

      <AnimatePresence mode="wait">
        {preview ? (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="mt-6"
          >
            <div className="relative overflow-hidden rounded-2xl border border-emerald-100 bg-slate-50">
              <img
                src={preview}
                alt="Selected leaf for analysis"
                className="mx-auto max-h-[320px] w-full object-contain"
              />

              {!loading && (
                <button
                  type="button"
                  onClick={onReset}
                  className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-md backdrop-blur-sm transition hover:bg-rose-50 hover:text-rose-600"
                  aria-label="Remove image"
                >
                  <FiX className="h-4 w-4" />
                </button>
              )}

              {loading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/50 backdrop-blur-sm">
                  <div className="relative">
                    <div className="h-16 w-16 rounded-full border-4 border-white/30 border-t-white animate-spin" />
                    <FaLeaf className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 text-white" />
                  </div>
                  <p className="text-lg font-semibold text-white">
                    {t('analyzing')}
                  </p>
                  <p className="text-sm text-white/70">
                    {t('pleaseWait')}
                  </p>
                </div>
              )}
            </div>

            {!loading && (
              <div className="mt-5 space-y-3">
                <button
                  type="button"
                  onClick={onAnalyze}
                  className="btn-primary w-full rounded-2xl px-6 py-4 text-base font-semibold transition-transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  🔍 {t('findDisease')}
                </button>
                <button
                  type="button"
                  onClick={onReset}
                  className="btn-secondary w-full rounded-2xl px-6 py-3 text-sm font-semibold transition hover:bg-emerald-50"
                >
                  ↻ {t('tryAgain')}
                </button>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="upload"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="mt-6"
          >
            <div
              role="button"
              tabIndex={0}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-all duration-300 sm:p-10
                ${
                  dragOver
                    ? 'animate-drag-glow border-[var(--color-primary)] bg-[var(--color-primary)]/5 scale-[1.01]'
                    : 'border-slate-200 hover:border-[var(--color-primary)]/40 hover:bg-[var(--color-primary)]/[0.03]'
                }`}
              aria-label="Upload leaf image"
            >
              <motion.div
                animate={dragOver ? { scale: 1.1, y: -4 } : { scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                <FiUploadCloud className="mx-auto h-12 w-12 text-[var(--color-secondary)]" />
              </motion.div>
              <p className="mt-4 text-base font-semibold text-slate-700">
                {t('takePhoto')}
              </p>
              <p className="mt-1 text-sm text-slate-400">
                {t('uploadDesc')}
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png"
              className="hidden"
              onChange={handleFileChange}
              aria-hidden="true"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-primary mt-5 w-full rounded-2xl px-6 py-4 text-base font-semibold transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <FiImage className="mr-2 inline-block h-5 w-5 align-[-3px]" />
              {t('pickFromGallery')}
            </button>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400">
              {t('supportedFormats')}
            </div>

            <div className="my-5 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                OR
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            {cameraSupported && (
              <button
                type="button"
                onClick={onStartCamera}
                className="btn-secondary w-full rounded-2xl px-6 py-3.5 text-sm font-semibold transition hover:bg-emerald-50"
              >
                <FiCamera className="mr-2 inline-block h-5 w-5 align-[-3px]" />
                {t('takePhoto')}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
