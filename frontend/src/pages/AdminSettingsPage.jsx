import { useState } from 'react';
import {
  createPricingProfile,
  getPricingProfiles,
  getSizingFormula,
  getSubsidySlabs,
  replaceSubsidySlabs,
  setAuthToken,
  updateSizingFormula,
} from '../services/api.js';

const AdminSettingsPage = () => {
  const [token, setTokenState] = useState(localStorage.getItem('authToken') || '');
  const [formula, setFormula] = useState(120);
  const [slabsInput, setSlabsInput] = useState('[{"minKw":1,"maxKw":1.99,"subsidyAmount":30000}]');
  const [pricing, setPricing] = useState({
    name: 'Default',
    panelsPerWatt: 18,
    inverterPerWatt: 4,
    structurePerWatt: 3,
    wiringPerWatt: 2.5,
    installationPerWatt: 3.5,
    netMeteringFlat: 12000,
    miscFlat: 10000,
    isDefault: true,
  });
  const [output, setOutput] = useState('');

  const setToken = (value) => {
    setTokenState(value);
    localStorage.setItem('authToken', value);
    setAuthToken(value);
  };

  const run = async (handler) => {
    try {
      setAuthToken(token);
      const data = await handler();
      setOutput(JSON.stringify(data, null, 2));
    } catch (error) {
      setOutput(JSON.stringify(error.response?.data || { message: error.message }, null, 2));
    }
  };

  return (
    <div className="stack">
      <section className="card">
        <h2>Admin Panel</h2>
        <label>
          Admin JWT Token
          <input value={token} onChange={(event) => setToken(event.target.value)} />
        </label>
      </section>

      <section className="card stack">
        <h3>Sizing Formula</h3>
        <label>
          Plant Size Formula Factor
          <input type="number" value={formula} onChange={(event) => setFormula(Number(event.target.value))} />
        </label>
        <div className="row">
          <button onClick={() => run(() => getSizingFormula())}>Fetch Current</button>
          <button className="btn-secondary" onClick={() => run(() => updateSizingFormula(formula))}>Update</button>
        </div>
      </section>

      <section className="card stack">
        <h3>Pricing Profile</h3>
        <div className="grid">
          {Object.entries(pricing).map(([key, value]) => (
            <label key={key}>
              {key}
              <input value={String(value)} onChange={(event) => setPricing((prev) => ({ ...prev, [key]: key === 'name' ? event.target.value : key === 'isDefault' ? event.target.value === 'true' : Number(event.target.value) }))} />
            </label>
          ))}
        </div>
        <div className="row">
          <button onClick={() => run(() => getPricingProfiles())}>Fetch Profiles</button>
          <button className="btn-secondary" onClick={() => run(() => createPricingProfile(pricing))}>Create Profile</button>
        </div>
      </section>

      <section className="card stack">
        <h3>Subsidy Slabs (JSON)</h3>
        <textarea rows="5" value={slabsInput} onChange={(event) => setSlabsInput(event.target.value)} />
        <div className="row">
          <button onClick={() => run(() => getSubsidySlabs())}>Fetch Slabs</button>
          <button className="btn-secondary" onClick={() => run(() => replaceSubsidySlabs(JSON.parse(slabsInput)))}>Replace Slabs</button>
        </div>
      </section>

      <section className="card">
        <h3>API Output</h3>
        <pre className="code">{output}</pre>
      </section>
    </div>
  );
};

export default AdminSettingsPage;
