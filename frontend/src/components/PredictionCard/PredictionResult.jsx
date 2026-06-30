import { motion } from 'framer-motion';
import {
  FiCheckCircle,
  FiDownload,
  FiShare2,
  FiRefreshCw,
  FiSave,
} from 'react-icons/fi';
import { useCropData } from '../../context/CropDataContext';
import { downloadScanReport } from '../../utils/report';
import { useLanguage } from '../../context/LanguageContext';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay },
});

/**
 * Badge – small colored status pill.
 */
function Badge({ tone, children }) {
  const styles = {
    healthy: 'bg-emerald-100 text-emerald-700',
    danger: 'bg-rose-100 text-rose-700',
    warning: 'bg-amber-100 text-amber-700',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${styles[tone] || styles.warning}`}
    >
      {children}
    </span>
  );
}

/**
 * InfoCard – single labeled info box.
 */
function InfoCard({ label, value }) {
  if (!value) return null;
  return (
    <div className="rounded-2xl border border-emerald-100 bg-white/80 p-4 shadow-sm">
      <p className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-slate-400">
        {label}
      </p>
      <p className="mt-1.5 text-sm font-semibold text-slate-800">{value}</p>
    </div>
  );
}

/**
 * Section – treatment / prevention / inputs panel.
 */
function Section({ icon: Icon, title, children }) {
  return (
    <div className="surface-card rounded-[24px] p-5">
      <div className="mb-3 flex items-center gap-2 text-[var(--color-primary)]">
        <Icon className="h-5 w-5" />
        <h3 className="text-base font-bold text-slate-900">{title}</h3>
      </div>
      {children}
    </div>
  );
}

/**
 * PredictionResult – replaces the UploadArea after a successful
 * prediction, showing full result details and action buttons.
 *
 * Props:
 *  - result      – prediction result object
 *  - previewUrl  – image preview URL
 *  - onScanAgain – callback to reset and scan again
 */
export default function PredictionResult({ result, previewUrl, onScanAgain }) {
  const { saveScan } = useCropData();
  const { t } = useLanguage();

  if (!result) return null;

  const healthy = result.is_healthy || result.healthy;
  const confidence =
    typeof result.confidence === 'number'
      ? Math.round(result.confidence * 10) / 10
      : result.confidence;

  /* Parse remedy markdown into structured sections */
  const sections = parseRemedy(result.remedy || '', t);

  const handleShare = async () => {
    const text = `CropGuard AI: ${result.crop} – ${result.disease} (${confidence}% confidence)`;
    if (navigator.share) {
      await navigator.share({ title: 'CropGuard AI Result', text, url: window.location.href });
    } else {
      await navigator.clipboard.writeText(text);
    }
  };

  const handleSave = () => {
    saveScan({
      id: `scan-${Date.now()}`,
      crop: result.crop,
      disease: result.disease || result.full_label,
      diseaseName: result.disease || result.full_label,
      scientificName: sections.scientificName || '',
      confidence,
      severity: sections.severity || (healthy ? 'None' : 'Medium'),
      healthy,
      previewUrl,
      capturedAt: new Date().toISOString(),
      treatment: sections.treatment,
      prevention: sections.prevention,
      fertilizer: sections.fertilizer,
      pesticide: sections.pesticide,
      organic: sections.organic,
      recoveryTime: sections.recoveryTime,
      weatherAdvice: sections.weatherAdvice,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45 }}
      className="space-y-5"
    >
      {/* ── Header card ── */}
      <motion.div
        {...fadeUp(0)}
        className={`rounded-[var(--radius-card)] border p-5 shadow-[0_20px_50px_rgba(15,23,42,0.07)] ${
          healthy
            ? 'border-emerald-200 bg-emerald-50/70'
            : 'border-rose-200 bg-white/90'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge tone={healthy ? 'healthy' : 'danger'}>
                {healthy ? `✓ ${t('healthy')}` : `⚠ ${t('diseased')}`}
              </Badge>
              {sections.severity && (
                <Badge tone={sections.severity === 'High' ? 'danger' : 'warning'}>
                  {sections.severity} {t('severity')}
                </Badge>
              )}
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {healthy ? 'Your crop looks healthy!' : 'Disease Detected'}
            </h2>
            <p className="mt-1.5 text-base text-slate-600">
              {t(result.crop) || result.crop} · {t(result.disease || result.full_label) || result.disease || result.full_label}
            </p>
          </div>
          <div className="rounded-[20px] bg-white px-5 py-3 text-right shadow-sm">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-slate-400">
              {t('confidence')}
            </p>
            <p className="text-3xl font-extrabold text-[var(--color-primary)]">
              {confidence}%
            </p>
          </div>
        </div>
      </motion.div>

      {/* ── Preview + Info grid ── */}
      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <motion.div {...fadeUp(0.05)} className="surface-card overflow-hidden rounded-[var(--radius-card)] p-4">
          {previewUrl && (
            <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-slate-50">
              <img
                src={previewUrl}
                alt="Analyzed leaf"
                className="mx-auto max-h-[300px] w-full object-contain"
              />
            </div>
          )}
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <InfoCard label="Crop Name" value={t(result.crop) || result.crop} />
            <InfoCard label="Disease Name" value={t(result.disease || result.full_label) || result.disease || result.full_label} />
            <InfoCard label="Scientific Name" value={sections.scientificName} />
            <InfoCard label="Severity" value={sections.severity} />
            <InfoCard label="Recovery Time" value={sections.recoveryTime} />
            <InfoCard label="Weather Advice" value={sections.weatherAdvice} />
          </div>
        </motion.div>

        {/* Treatment panels */}
        <div className="space-y-4">
          {sections.treatment.length > 0 && (
            <motion.div {...fadeUp(0.1)}>
              <Section icon={FiCheckCircle} title={t('treatment')}>
                <ul className="space-y-1.5 text-sm leading-6 text-slate-600">
                  {sections.treatment.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </Section>
            </motion.div>
          )}

          {sections.prevention.length > 0 && (
            <motion.div {...fadeUp(0.13)}>
              <Section icon={FiCheckCircle} title={t('preventionTips')}>
                <ul className="space-y-1.5 text-sm leading-6 text-slate-600">
                  {sections.prevention.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </Section>
            </motion.div>
          )}

          <motion.div {...fadeUp(0.16)}>
            <Section icon={FiCheckCircle} title="Recommended Inputs">
              <div className="space-y-2 text-sm text-slate-600">
                {sections.fertilizer.length > 0 && (
                  <p>
                    <span className="font-semibold text-slate-800">Fertilizer:</span>{' '}
                    {sections.fertilizer.join(', ')}
                  </p>
                )}
                {sections.pesticide.length > 0 && (
                  <p>
                    <span className="font-semibold text-slate-800">Pesticide:</span>{' '}
                    {sections.pesticide.join(', ')}
                  </p>
                )}
                {sections.organic.length > 0 && (
                  <p>
                    <span className="font-semibold text-slate-800">Organic Solution:</span>{' '}
                    {sections.organic.join(', ')}
                  </p>
                )}
              </div>
            </Section>
          </motion.div>
        </div>
      </div>

      {/* ── Action buttons ── */}
      <motion.div {...fadeUp(0.2)} className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onScanAgain}
          className="btn-primary flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold"
        >
          <FiRefreshCw className="h-4 w-4" /> Scan Again
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="btn-secondary flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold"
        >
          <FiSave className="h-4 w-4" /> {t('saveResult')}
        </button>
        <button
          type="button"
          onClick={() => downloadScanReport(result)}
          className="btn-secondary flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold"
        >
          <FiDownload className="h-4 w-4" /> {t('downloadReport')}
        </button>
        <button
          type="button"
          onClick={handleShare}
          className="btn-secondary flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold"
        >
          <FiShare2 className="h-4 w-4" /> {t('share')}
        </button>
      </motion.div>
    </motion.div>
  );
}

/**
 * parseRemedy – extracts structured sections from the Gemini markdown remedy.
 * Returns default empty arrays / strings for any missing section.
 */
function parseRemedy(md) {
  const result = {
    scientificName: '',
    severity: '',
    recoveryTime: '',
    weatherAdvice: '',
    treatment: [],
    prevention: [],
    fertilizer: [],
    pesticide: [],
    organic: [],
  };

  if (!md) return result;

  if (typeof md === 'object') {
    result.scientificName = md['Scientific Name'] !== 'N/A' ? md['Scientific Name'] : '';
    result.severity = md['Severity'] || (md['Treatment']?.length > 3 ? 'High' : 'Medium');
    result.treatment = Array.isArray(md['Treatment']) ? md['Treatment'] : [];
    result.prevention = Array.isArray(md['Prevention']) ? md['Prevention'] : [];
    result.fertilizer = Array.isArray(md['Recommended Fertilizer']) ? md['Recommended Fertilizer'] : [];
    result.pesticide = Array.isArray(md['Recommended Pesticide']) ? md['Recommended Pesticide'] : [];
    result.organic = Array.isArray(md['Organic Solution']) ? md['Organic Solution'] : [];
    result.weatherAdvice = md['Weather Advice'] || 'Spray when winds are calm and humidity is moderate.';
    result.recoveryTime = '2-3 weeks with proper care';
    return result;
  }


  const lines = md.split('\n');
  let currentSection = '';

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    const lower = line.toLowerCase();

    // Check for English, Telugu, Hindi keywords
    if (lower.includes('immediate action') || lower.includes('treatment') || lower.includes('చికిత్స') || lower.includes('చర్య') || lower.includes('उपचार') || lower.includes('कार्रवाई')) {
      currentSection = 'treatment';
      continue;
    }
    if (lower.includes('prevention') || lower.includes('నివారణ') || lower.includes('रोकथाम')) {
      currentSection = 'prevention';
      continue;
    }
    if (lower.includes('fertilizer') || lower.includes('nutrition') || lower.includes('ఎరువు') || lower.includes('పోషణ') || lower.includes('उर्वरक') || lower.includes('पोषण')) {
      currentSection = 'fertilizer';
      continue;
    }
    if (lower.includes('pesticide') || lower.includes('fungicide') || lower.includes('పురుగుమందు') || lower.includes('కీటకనాశిని') || lower.includes('कीटनाशक') || lower.includes('कवकनाशी')) {
      currentSection = 'pesticide';
      continue;
    }
    if (lower.includes('organic') || lower.includes('natural') || lower.includes('సేంద్రియ') || lower.includes('సహజ') || lower.includes('जैविक') || lower.includes('प्राकृतिक')) {
      currentSection = 'organic';
      continue;
    }
    if (lower.includes('recovery') || lower.includes('కోలుకు') || lower.includes('रिकवरी')) {
      currentSection = 'recovery';
      continue;
    }
    if (lower.includes('weather') || lower.includes('వాతావరణ') || lower.includes('मौसम')) {
      currentSection = 'weather';
      continue;
    }

    // Skip markdown headers
    if (line.startsWith('#')) continue;

    const bullet = line.replace(/^[-•*]\s*/, '').trim();
    if (!bullet) continue;

    switch (currentSection) {
      case 'treatment':
        result.treatment.push(bullet);
        break;
      case 'prevention':
        result.prevention.push(bullet);
        break;
      case 'fertilizer':
        result.fertilizer.push(bullet);
        break;
      case 'pesticide':
        result.pesticide.push(bullet);
        break;
      case 'organic':
        result.organic.push(bullet);
        break;
      case 'recovery':
        if (!result.recoveryTime) result.recoveryTime = bullet;
        break;
      case 'weather':
        if (!result.weatherAdvice) result.weatherAdvice = bullet;
        break;
      default:
        break;
    }
  }

  // Defaults
  if (!result.recoveryTime) result.recoveryTime = '2-3 weeks with proper care';
  if (!result.weatherAdvice) result.weatherAdvice = 'Spray when winds are calm and humidity is moderate.';
  if (!result.severity) result.severity = result.treatment.length > 3 ? 'High' : 'Medium';

  return result;
}
