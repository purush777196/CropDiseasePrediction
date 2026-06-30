import { jsPDF } from 'jspdf';

function writeLines(pdf, lines, startY, lineHeight = 8) {
  let y = startY;
  lines.forEach((line) => {
    if (y > 275) {
      pdf.addPage();
      y = 18;
    }
    pdf.text(line, 14, y);
    y += lineHeight;
  });
  return y;
}

export function downloadScanReport(scan) {
  const pdf = new jsPDF();
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(20);
  pdf.text('CropGuard AI Report', 14, 18);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(11);
  pdf.text(`Generated: ${new Date(scan.capturedAt).toLocaleString()}`, 14, 28);
  pdf.text(`Crop: ${scan.crop}`, 14, 38);
  pdf.text(`Disease: ${scan.diseaseName}`, 14, 46);
  pdf.text(`Scientific Name: ${scan.scientificName}`, 14, 54);
  pdf.text(`Confidence: ${scan.confidence}%`, 14, 62);
  pdf.text(`Severity: ${scan.severity}`, 14, 70);
  pdf.text(`Recovery Time: ${scan.recoveryTime}`, 14, 78);

  let y = 92;

  const sections = [
    ['Treatment', scan.treatment],
    ['Prevention', scan.prevention],
    ['Recommended Fertilizer', scan.fertilizer],
    ['Recommended Pesticide', scan.pesticide],
    ['Organic Solution', scan.organic],
    ['Weather Advice', scan.weatherAdvice],
  ];

  sections.forEach(([title, items]) => {
    pdf.setFont('helvetica', 'bold');
    pdf.text(title, 14, y);
    y += 8;
    pdf.setFont('helvetica', 'normal');
    y = writeLines(pdf, (items || []).map((item) => `- ${item}`), y);
    y += 2;
  });

  pdf.save(`CropGuard-AI-${scan.crop}-${Date.now()}.pdf`);
}

export function downloadHistoryPdf(history) {
  const pdf = new jsPDF();
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(20);
  pdf.text('CropGuard AI History', 14, 18);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(11);
  pdf.text(`Exported: ${new Date().toLocaleString()}`, 14, 28);

  let y = 42;
  history.forEach((item, index) => {
    if (y > 270) {
      pdf.addPage();
      y = 18;
    }
    pdf.setFont('helvetica', 'bold');
    pdf.text(`${index + 1}. ${item.crop} - ${item.disease}`, 14, y);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Confidence: ${item.confidence}% | Severity: ${item.severity}`, 14, y + 8);
    pdf.text(`Date: ${new Date(item.createdAt).toLocaleString()}`, 14, y + 16);
    y += 28;
  });

  pdf.save(`CropGuard-AI-History-${Date.now()}.pdf`);
}