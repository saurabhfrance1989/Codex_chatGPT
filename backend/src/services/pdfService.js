import PDFDocument from 'pdfkit';

export const createProposalPdf = (payload) => {
  const doc = new PDFDocument({ size: 'A4', margin: 40 });
  const chunks = [];

  doc.on('data', (chunk) => chunks.push(chunk));

  doc.fontSize(20).text('Solar Proposal', { align: 'center' });
  doc.moveDown();

  doc.fontSize(12).text(`Customer: ${payload.lead.customerName}`);
  doc.text(`Location: ${payload.lead.city}, ${payload.lead.state}`);
  doc.text(`Recommended Plant Size: ${payload.sizing.recommendedPlantSizeKw} kW`);
  doc.text(`Panels: ${payload.sizing.numberOfPanels}`);
  doc.text(`Inverter Capacity: ${payload.sizing.inverterCapacityKw} kW`);

  doc.moveDown();
  doc.text(`Total Cost: ₹${payload.cost.totalProjectCost.toLocaleString('en-IN')}`);
  doc.text(`Subsidy: ₹${payload.subsidy.subsidyAmount.toLocaleString('en-IN')}`);
  doc.text(`Net Payable: ₹${payload.netPayable.toLocaleString('en-IN')}`);
  doc.text(`EMI: ₹${payload.emi.monthlyEmi.toLocaleString('en-IN')} / month`);

  doc.moveDown();
  doc.text(`Annual Generation: ${payload.savings.annualGeneration} kWh`);
  doc.text(`Payback Period: ${payload.savings.paybackYear || 'Beyond analysis window'} years`);
  doc.text(`25-Year Savings: ₹${payload.savings.totalSavings.toLocaleString('en-IN')}`);
  doc.text(`ROI: ${payload.savings.roiPct}%`);

  doc.moveDown();
  doc.fontSize(10).text('Warranty: 25 years panel performance, 5 years inverter, 1 year workmanship');
  doc.text('Installation Timeline: 15-25 days post approval and discom formalities');
  doc.text('Terms: Final pricing subject to site survey and discom policy.');

  doc.end();

  return new Promise((resolve) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
  });
};
