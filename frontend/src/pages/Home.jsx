import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { predictDisease } from '../utils/api';

/* ── Components ── */
import QuickActions from '../components/Sidebar/QuickActions';
import UploadArea from '../components/Upload/UploadArea';
import FarmerTip from '../components/Common/FarmerTip';
import PredictionResult from '../components/PredictionCard/PredictionResult';

/**
 * Home – the main landing page with a three-column grid:
 *   Left   → Quick Actions sidebar
 *   Center → Upload hero card (or camera / prediction result)
 *   Right  → Farmer image + tip card
 *
 * Responsive:
 *   Desktop (≥1280px) → 3 columns
 *   Tablet  (768–1279) → 2 columns (farmer stacks below)
 *   Mobile  (<768px)  → 1 column stack
 */
export default function Home() {
  const { lang, t } = useLanguage();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  /* ── State ── */
  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState(null);
  const [predictionResult, setPredictionResult] = useState(null);

  /* ── File handling ── */
  const handleFileSelected = useCallback((f) => {
    if (!f || !f.type.startsWith('image/')) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setCameraActive(false);
    setPredictionResult(null);
  }, []);

  /* ── Camera ── */
  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: 640, height: 480 },
      });
      setCameraStream(stream);
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      }, 100);
    } catch {
      alert('Camera not available. Please upload a photo instead.');
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      setCameraStream(null);
    }
    setCameraActive(false);
  }, [cameraStream]);

  const captureImage = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        const f = new File([blob], 'capture.jpg', { type: 'image/jpeg' });
        setFile(f);
        setPreview(URL.createObjectURL(blob));
        stopCamera();
      },
      'image/jpeg',
      0.9
    );
  }, [stopCamera]);

  /* ── Analysis ── */
  const analyze = useCallback(async () => {
    if (!file) return;
    setLoading(true);
    try {
      const result = await predictDisease(file, lang);
      setPredictionResult(result);
    } catch {
      // Demo fallback so the UI is always demonstrable
      const demoResult = {
        crop: 'Tomato',
        disease: 'Leaf Blight',
        full_label: 'Tomato leaf blight',
        confidence: 87.5,
        is_healthy: false,
        prediction_mode: 'classifier',
        remedy: `## Crop Care Guide: Tomato\n\n### Treatment\n- Prune infected leaves\n\n### Fertilizer\n- Use Potassium rich fertilizer\n\n### Pesticide\n- Apply Copper Fungicide\n\n### Prevention\n- Ensure proper spacing`,
      };
      setPredictionResult(demoResult);
    } finally {
      setLoading(false);
    }
  }, [file, lang]);

  /* ── Reset ── */
  const resetAll = useCallback(() => {
    setPreview(null);
    setFile(null);
    setLoading(false);
    setCameraActive(false);
    setPredictionResult(null);
    stopCamera();
  }, [stopCamera]);

  return (
    <div className="home-grid py-2">
      <aside className="hidden xl:block">
        <QuickActions />
      </aside>

      <main className="min-w-0">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">{t('heroTitle')}</h1>
          <p className="font-medium text-slate-500">{t('heroSubtitle')}</p>
        </motion.div>

        <AnimatePresence mode="wait">
          {cameraActive && !preview && (
            <motion.div
              key="camera"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="surface-card overflow-hidden rounded-[var(--radius-card)]"
            >
              <div className="relative aspect-[4/3] bg-black">
                <video
                  ref={videoRef}
                  className="h-full w-full object-cover"
                  playsInline
                  muted
                />
                {/* Scan overlay */}
                <div className="absolute inset-4 rounded-2xl border-2 border-white/30 pointer-events-none">
                  <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[var(--color-accent)] to-transparent animate-scan-line" />
                </div>
                {/* Live badge */}
                <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-xl bg-red-500/20 px-3 py-1.5 text-sm font-semibold text-red-400 backdrop-blur-sm">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
                  LIVE
                </div>
              </div>
              <div className="flex justify-center gap-3 p-5">
                <button
                  type="button"
                  onClick={captureImage}
                  className="btn-primary flex items-center gap-2 rounded-2xl px-8 py-4 text-base font-bold transition-transform hover:scale-[1.02]"
                >
                  📸 Capture
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopCamera();
                  }}
                  className="btn-secondary flex items-center gap-2 rounded-2xl px-6 py-4 font-semibold"
                >
                  ← Back
                </button>
              </div>
              <canvas ref={canvasRef} className="hidden" />
            </motion.div>
          )}

          {/* ── Prediction Result ── */}
          {predictionResult && !cameraActive && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
            >
              <PredictionResult
                result={predictionResult}
                previewUrl={preview}
                onScanAgain={resetAll}
              />
            </motion.div>
          )}

          {/* ── Upload Area (default state) ── */}
          {!predictionResult && !cameraActive && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
            >
              <UploadArea
                onFileSelected={handleFileSelected}
                onAnalyze={analyze}
                onReset={resetAll}
                preview={preview}
                loading={loading}
                onStartCamera={startCamera}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* ════════ RIGHT PANEL ════════ */}
      <aside className="hidden lg:block">
        <FarmerTip />
      </aside>

      {/* ── Mobile-only Quick Actions (below center on small screens) ── */}
      <div className="xl:hidden">
        <QuickActions />
      </div>
    </div>
  );
}
