export function formatConfidence(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) return 0;
  return value <= 1 ? Math.round(value * 100) : Math.round(value);
}

export function getSeverityLabel(confidence, healthy) {
  if (healthy) return { label: 'Low', tone: 'success', badge: 'Healthy' };
  if (confidence >= 90) return { label: 'Critical', tone: 'danger', badge: 'Diseased' };
  if (confidence >= 75) return { label: 'High', tone: 'warning', badge: 'Diseased' };
  return { label: 'Moderate', tone: 'success', badge: 'Diseased' };
}

export function parseBulletSections(remedyText = '') {
  const lines = remedyText.split('\n').map((line) => line.trim());
  const sections = {
    treatment: [],
    prevention: [],
    fertilizer: [],
    pesticide: [],
    organic: [],
    weatherAdvice: [],
  };

  let activeSection = null;

  for (const line of lines) {
    const lower = line.toLowerCase();

    if (lower.includes('immediate') || lower.includes('treatment')) {
      activeSection = 'treatment';
      continue;
    }

    if (lower.includes('prevent')) {
      activeSection = 'prevention';
      continue;
    }

    if (lower.includes('fertilizer') || lower.includes('nutrition')) {
      activeSection = 'fertilizer';
      continue;
    }

    if (lower.includes('pesticide') || lower.includes('fungicide') || lower.includes('medicine')) {
      activeSection = 'pesticide';
      continue;
    }

    if (lower.includes('organic') || lower.includes('natural')) {
      activeSection = 'organic';
      continue;
    }

    if (lower.includes('weather')) {
      activeSection = 'weatherAdvice';
      continue;
    }

    if (line.startsWith('-') && activeSection) {
      sections[activeSection].push(line.replace(/^-\s*/, ''));
    }
  }

  return sections;
}

function fallbackScientificName(crop) {
  const lookup = {
    Tomato: 'Solanum lycopersicum',
    Rice: 'Oryza sativa',
    Potato: 'Solanum tuberosum',
    Corn: 'Zea mays',
    Maize: 'Zea mays',
    Wheat: 'Triticum aestivum',
    Cashew: 'Anacardium occidentale',
    Sugarcane: 'Saccharum officinarum',
    Cassava: 'Manihot esculenta',
  };

  return lookup[crop] || `${crop} species`;
}

export function normalizePrediction(payload = {}, previewUrl = '', lang = 'en') {
  const confidence = formatConfidence(payload.confidence ?? payload.score ?? 0.92);
  const crop = payload.crop || payload.crop_name || 'Crop';
  const disease = payload.disease || payload.full_label || payload.label || 'Healthy';
  const healthy = Boolean(payload.is_healthy) || /healthy/i.test(disease);
  const severity = getSeverityLabel(confidence, healthy);
  const sections = parseBulletSections(payload.remedy || payload.advice || '');

  const scan = {
    id: payload.id || (globalThis.crypto?.randomUUID?.() ?? `scan-${Date.now()}`),
    crop,
    diseaseName: disease,
    scientificName: payload.scientific_name || fallbackScientificName(crop),
    confidence,
    severity: severity.label,
    severityTone: severity.tone,
    badge: severity.badge,
    healthy,
    previewUrl,
    language: lang,
    capturedAt: new Date().toISOString(),
    remedy: payload.remedy || '',
    treatment: payload.treatment || sections.treatment,
    prevention: payload.prevention || sections.prevention,
    fertilizer: payload.fertilizer || sections.fertilizer,
    pesticide: payload.pesticide || sections.pesticide,
    organic: payload.organic || sections.organic,
    weatherAdvice: payload.weatherAdvice || sections.weatherAdvice,
    recoveryTime: payload.recovery_time || (healthy ? 'No treatment required' : '7 to 14 days with care'),
  };

  if (!scan.treatment.length && !healthy) {
    scan.treatment = [
      'Remove heavily infected leaves to stop the spread.',
      'Keep the plant canopy dry and improve airflow.',
      'Recheck after the next watering cycle.',
    ];
  }

  if (!scan.prevention.length) {
    scan.prevention = [
      'Inspect the crop every morning for early symptoms.',
      'Avoid overhead watering during humid hours.',
      'Rotate crops between seasons to break the disease cycle.',
    ];
  }

  if (!scan.fertilizer.length) {
    scan.fertilizer = ['Apply balanced NPK fertilizer only if the crop looks weak.'];
  }

  if (!scan.pesticide.length && !healthy) {
    scan.pesticide = ['Use a fungicide recommended by your local agri officer.'];
  }

  if (!scan.organic.length) {
    scan.organic = ['Add compost tea or neem-based spray as a gentle support measure.'];
  }

  if (!scan.weatherAdvice.length) {
    scan.weatherAdvice = healthy
      ? ['No weather restrictions for a healthy crop.']
      : ['Spray in calm weather with low wind and no rain forecast.'];
  }

  return scan;
}