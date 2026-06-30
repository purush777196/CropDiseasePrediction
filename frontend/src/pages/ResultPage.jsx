import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiDownload, FiShare2, FiCheckCircle, FiAlertTriangle } from 'react-icons/fi';
import { useCropData } from '../context/CropDataContext';
import { downloadScanReport } from '../utils/report';
import { formatConfidence } from '../utils/scan';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay },
});

function Badge({ tone, children }) {
  const classes = tone === 'healthy' ? 'bg-emerald-100 text-emerald-700' : tone === 'danger' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700';
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${classes}`}>{children}</span>;
}

export default function ResultPage() {
  const { state } = useLocation();
  const { lastScan, saveScan } = useCropData();
  const navigate = useNavigate();

  const result = state?.result || lastScan;

  if (!result) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-3xl items-center justify-center px-4 text-center">
        <motion.div {...fadeUp(0)} className="surface-card rounded-[32px] p-8">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <FiAlertTriangle className="h-9 w-9" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900">No scan results yet</h1>
          <p className="mt-3 text-slate-600">Upload a leaf image first so CropGuard AI can generate a report.</p>
          <Link to="/" className="btn-primary mt-6 inline-flex items-center gap-2 rounded-2xl px-6 py-3 font-semibold">
            <FiArrowLeft className="h-4 w-4" /> Go to Home
          </Link>
        </motion.div>
      </div>
    );
  }

  const healthy = Boolean(result.healthy);
  const confidence = formatConfidence(result.confidence);

  const shareResult = async () => {
    const text = `CropGuard AI: ${result.crop} - ${result.diseaseName} (${confidence}%).`;
    if (navigator.share) {
      await navigator.share({ title: 'CropGuard AI Result', text, url: window.location.href });
    } else {
      await navigator.clipboard.writeText(text);
    }
  };

  return (
    <div className="space-y-6">
      <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#1F5E28] transition hover:text-[#2E7D32]">
        <FiArrowLeft className="h-4 w-4" /> Scan Again
      </Link>

      <motion.section {...fadeUp(0.05)} className={`rounded-[36px] border p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] ${healthy ? 'border-emerald-200 bg-emerald-50/70' : 'border-rose-200 bg-white/80'}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <Badge tone={healthy ? 'healthy' : 'danger'}>{healthy ? 'Healthy' : 'Diseased'}</Badge>
              <Badge tone={result.severityTone === 'warning' ? 'warning' : result.severityTone === 'danger' ? 'danger' : 'healthy'}>{result.severity}</Badge>
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">{healthy ? 'Your crop looks healthy.' : 'Disease detected.'}</h1>
            <p className="mt-2 text-lg text-slate-600">{result.crop} · {result.diseaseName}</p>
          </div>
          <div className="rounded-[28px] bg-white px-5 py-4 text-right shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Confidence</p>
            <p className="text-4xl font-extrabold text-[#2E7D32]">{confidence}%</p>
          </div>
        </div>
      </motion.section>

      <motion.section {...fadeUp(0.1)} className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="surface-card overflow-hidden rounded-[36px] p-5">
          {result.previewUrl && (
            <div className="overflow-hidden rounded-[30px] border border-emerald-100 bg-slate-50">
              <img src={result.previewUrl} alt="Leaf preview" className="max-h-[420px] w-full object-contain" />
            </div>
          )}

          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <InfoCard label="Crop Name" value={result.crop} />
            <InfoCard label="Disease Name" value={result.diseaseName} />
            <InfoCard label="Scientific Name" value={result.scientificName} />
            <InfoCard label="Severity" value={result.severity} />
            <InfoCard label="Recovery Time" value={result.recoveryTime} />
            <InfoCard label="Weather Advice" value={result.weatherAdvice?.[0] || 'Spray when winds are calm.'} />
          </div>
        </div>

        <div className="space-y-6">
          <div className="surface-card rounded-[32px] p-5">
            <div className="mb-3 flex items-center gap-2 text-[#2E7D32]"><FiCheckCircle className="h-5 w-5" /><h2 className="text-lg font-bold text-slate-900">Treatment</h2></div>
            <ul className="space-y-2 text-sm leading-6 text-slate-600">
              {(result.treatment || []).map((item, index) => <li key={index}>• {item}</li>)}
            </ul>
          </div>

          <div className="surface-card rounded-[32px] p-5">
            <div className="mb-3 flex items-center gap-2 text-[#2E7D32]"><FiCheckCircle className="h-5 w-5" /><h2 className="text-lg font-bold text-slate-900">Prevention</h2></div>
            <ul className="space-y-2 text-sm leading-6 text-slate-600">
              {(result.prevention || []).map((item, index) => <li key={index}>• {item}</li>)}
            </ul>
          </div>

          <div className="surface-card rounded-[32px] p-5">
            <div className="mb-3 flex items-center gap-2 text-[#2E7D32]"><FiCheckCircle className="h-5 w-5" /><h2 className="text-lg font-bold text-slate-900">Recommended Inputs</h2></div>
            <div className="space-y-3 text-sm text-slate-600">
              <p><span className="font-semibold text-slate-800">Fertilizer:</span> {(result.fertilizer || []).join(' ')}</p>
              <p><span className="font-semibold text-slate-800">Pesticide:</span> {(result.pesticide || []).join(' ')}</p>
              <p><span className="font-semibold text-slate-800">Organic Solution:</span> {(result.organic || []).join(' ')}</p>
            </div>
          </div>
        </div>
      </motion.section>

      <motion.section {...fadeUp(0.15)} className="flex flex-wrap gap-3">
        <button type="button" onClick={() => navigate('/')} className="btn-primary rounded-2xl px-5 py-3 text-sm font-semibold">Scan Again</button>
        <button type="button" onClick={() => saveScan(result)} className="btn-secondary rounded-2xl px-5 py-3 text-sm font-semibold">Save Result</button>
        <button type="button" onClick={() => downloadScanReport(result)} className="btn-secondary rounded-2xl px-5 py-3 text-sm font-semibold"><FiDownload className="inline-block align-[-2px]" /> Download Report</button>
        <button type="button" onClick={shareResult} className="btn-secondary rounded-2xl px-5 py-3 text-sm font-semibold"><FiShare2 className="inline-block align-[-2px]" /> Share</button>
      </motion.section>
    </div>
  );
}

function InfoCard({ label, value }) {
  return (
    <div className="rounded-[24px] border border-emerald-100 bg-white/80 p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">{label}</p>
      <p className="mt-2 text-sm font-semibold text-slate-800">{value}</p>
    </div>
  );
}
