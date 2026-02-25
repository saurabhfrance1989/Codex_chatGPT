import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const initialState = {
  customerName: '',
  mobileNumber: '',
  email: '',
  address: '',
  city: '',
  state: '',
  discom: '',
  monthlyBillAmount: 5000,
  sanctionLoadKw: 5,
  connectionType: 'residential',
  roofType: 'rcc',
  shadowFreeAreaSqft: 700,
  roofDirection: 'South',
  tiltAngle: 15,
  floors: 1,
  powerCutHours: 1,
  googleMapLink: '',
  downPayment: 50000,
  loanTenureMonths: 84,
  interestRatePct: 10,
  tariffPerKwh: 8,
  tariffEscalationPct: 3,
  maintenancePerYear: 3000,
  inverterReplacementYear: 12,
  inverterReplacementCost: 70000,
};

const numericFields = [
  'monthlyBillAmount',
  'sanctionLoadKw',
  'shadowFreeAreaSqft',
  'tiltAngle',
  'floors',
  'powerCutHours',
  'downPayment',
  'loanTenureMonths',
  'interestRatePct',
  'tariffPerKwh',
  'tariffEscalationPct',
  'maintenancePerYear',
  'inverterReplacementYear',
  'inverterReplacementCost',
];

const steps = [
  { title: 'Lead Input', fields: ['customerName', 'mobileNumber', 'email', 'address', 'city', 'state', 'discom', 'monthlyBillAmount', 'sanctionLoadKw', 'connectionType'] },
  { title: 'Rooftop & Technical', fields: ['roofType', 'shadowFreeAreaSqft', 'roofDirection', 'tiltAngle', 'floors', 'powerCutHours', 'googleMapLink'] },
  { title: 'Finance & Savings', fields: ['downPayment', 'loanTenureMonths', 'interestRatePct', 'tariffPerKwh', 'tariffEscalationPct', 'maintenancePerYear', 'inverterReplacementYear', 'inverterReplacementCost'] },
];

const label = (key) => key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase());

const LeadWizardPage = () => {
  const [form, setForm] = useState(() => {
    const saved = sessionStorage.getItem('proposalDraft');
    return saved ? JSON.parse(saved) : initialState;
  });
  const [stepIndex, setStepIndex] = useState(0);
  const navigate = useNavigate();

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: numericFields.includes(name) ? Number(value) : value }));
  };

  const step = steps[stepIndex];

  const canContinue = useMemo(() => {
    if (stepIndex === 0) {
      return form.customerName && form.mobileNumber && form.email && form.city && form.state && form.discom;
    }
    return true;
  }, [form, stepIndex]);

  const saveDraft = () => sessionStorage.setItem('proposalDraft', JSON.stringify(form));

  const onNext = () => {
    saveDraft();
    setStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
  };

  const onBack = () => setStepIndex((prev) => Math.max(prev - 1, 0));

  const onSubmit = (event) => {
    event.preventDefault();
    saveDraft();
    navigate('/proposal');
  };

  return (
    <section className="card">
      <div className="wizard-head">
        <h2>Lead Form Wizard</h2>
        <p>Step {stepIndex + 1} of {steps.length}: {step.title}</p>
      </div>

      <form className="grid" onSubmit={onSubmit}>
        {step.fields.map((key) => (
          <label key={key}>
            {label(key)}
            {key.includes('Type') || key === 'roofType' ? (
              <select name={key} value={form[key]} onChange={onChange}>
                {key === 'connectionType' && (
                  <>
                    <option value="residential">Residential</option>
                    <option value="commercial">Commercial</option>
                  </>
                )}
                {key === 'roofType' && (
                  <>
                    <option value="rcc">RCC</option>
                    <option value="tin">Tin</option>
                    <option value="ground">Ground</option>
                  </>
                )}
              </select>
            ) : (
              <input name={key} value={form[key]} onChange={onChange} />
            )}
          </label>
        ))}

        <div className="wizard-actions full">
          {stepIndex > 0 && <button type="button" className="btn-secondary" onClick={onBack}>Back</button>}
          {stepIndex < steps.length - 1 ? (
            <button type="button" disabled={!canContinue} onClick={onNext}>Next</button>
          ) : (
            <button type="submit">Go to Proposal Preview</button>
          )}
        </div>
      </form>
    </section>
  );
};

export default LeadWizardPage;
