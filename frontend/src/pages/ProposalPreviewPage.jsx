import { useMemo, useState } from 'react';
import SavingsChart from '../components/SavingsChart.jsx';
import { createProposal, downloadProposalPdf, setAuthToken } from '../services/api.js';

const ProposalPreviewPage = () => {
  const draft = JSON.parse(sessionStorage.getItem('proposalDraft') || '{}');
  const savedToken = localStorage.getItem('authToken') || '';

  const [token, setToken] = useState(savedToken);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const payload = useMemo(() => ({
    lead: {
      customerName: draft.customerName,
      mobileNumber: draft.mobileNumber,
      email: draft.email,
      address: draft.address,
      city: draft.city,
      state: draft.state,
      discom: draft.discom,
      monthlyBillAmount: Number(draft.monthlyBillAmount),
      sanctionLoadKw: Number(draft.sanctionLoadKw),
      connectionType: draft.connectionType,
      roofType: draft.roofType,
      shadowFreeAreaSqft: Number(draft.shadowFreeAreaSqft),
      roofDirection: draft.roofDirection,
      tiltAngle: Number(draft.tiltAngle),
      floors: Number(draft.floors),
      powerCutHours: Number(draft.powerCutHours),
      googleMapLink: draft.googleMapLink || '',
    },
    finance: {
      downPayment: Number(draft.downPayment),
      loanTenureMonths: Number(draft.loanTenureMonths),
      interestRatePct: Number(draft.interestRatePct),
      tariffPerKwh: Number(draft.tariffPerKwh),
      tariffEscalationPct: Number(draft.tariffEscalationPct),
      maintenancePerYear: Number(draft.maintenancePerYear),
      inverterReplacementYear: Number(draft.inverterReplacementYear),
      inverterReplacementCost: Number(draft.inverterReplacementCost),
    },
  }), [draft]);

  const runProposal = async () => {
    setLoading(true);
    setError('');
    try {
      localStorage.setItem('authToken', token);
      setAuthToken(token);
      const data = await createProposal(payload);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate proposal preview');
    } finally {
      setLoading(false);
    }
  };

  const exportPdf = async () => {
    try {
      setAuthToken(token);
      const blob = await downloadProposalPdf(payload);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `proposal-${draft.customerName || 'customer'}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.response?.data?.message || 'PDF export failed');
    }
  };

  return (
    <div className="stack">
      <section className="card">
        <h2>Proposal Preview</h2>
        <p className="muted">Paste JWT token once (sales/admin login token), then generate proposal.</p>
        <label>
          JWT Token
          <input value={token} onChange={(event) => setToken(event.target.value)} placeholder="Bearer token (without Bearer prefix)" />
        </label>
        <div className="row">
          <button onClick={runProposal} disabled={loading}>{loading ? 'Generating...' : 'Generate from Backend'}</button>
          <button className="btn-secondary" onClick={exportPdf}>Download PDF</button>
        </div>
        {error && <p className="error">{error}</p>}
      </section>

      {result && (
        <>
          <section className="card two-col">
            <div>
              <h3>Technical Design</h3>
              <p>Plant Size: <strong>{result.sizing.recommendedPlantSizeKw} kW</strong></p>
              <p>Panels: <strong>{result.sizing.numberOfPanels}</strong></p>
              <p>Inverter Capacity: <strong>{result.sizing.inverterCapacityKw} kW</strong></p>
              <p>Roof Utilization: <strong>{result.sizing.roofUtilizationPct}%</strong></p>
            </div>
            <div>
              <h3>Financial Summary</h3>
              <p>Total Cost: <strong>₹{result.cost.totalProjectCost.toLocaleString('en-IN')}</strong></p>
              <p>Subsidy: <strong>₹{result.subsidy.subsidyAmount.toLocaleString('en-IN')}</strong></p>
              <p>Net Payable: <strong>₹{result.netPayable.toLocaleString('en-IN')}</strong></p>
              <p>Monthly EMI: <strong>₹{result.emi.monthlyEmi.toLocaleString('en-IN')}</strong></p>
              <p>Payback: <strong>{result.savings.paybackYear || 'N/A'} years</strong></p>
            </div>
          </section>

          <SavingsChart data={result.savings.yearly || []} />
        </>
      )}
    </div>
  );
};

export default ProposalPreviewPage;
