import axios from 'axios';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api',
});

export const setAuthToken = (token) => {
  if (!token) {
    delete client.defaults.headers.common.Authorization;
    return;
  }
  client.defaults.headers.common.Authorization = `Bearer ${token}`;
};

export const createProposal = async (payload) => {
  const { data } = await client.post('/proposals', payload);
  return data;
};

export const downloadProposalPdf = async (payload) => {
  const { data } = await client.post('/proposals/pdf', payload, { responseType: 'blob' });
  return data;
};

export const getPricingProfiles = async () => {
  const { data } = await client.get('/admin/pricing-profiles');
  return data;
};

export const createPricingProfile = async (payload) => {
  const { data } = await client.post('/admin/pricing-profiles', payload);
  return data;
};

export const getSubsidySlabs = async () => {
  const { data } = await client.get('/admin/subsidy-slabs');
  return data;
};

export const replaceSubsidySlabs = async (slabs) => {
  const { data } = await client.post('/admin/subsidy-slabs', { slabs });
  return data;
};

export const getSizingFormula = async () => {
  const { data } = await client.get('/admin/sizing-formula');
  return data;
};

export const updateSizingFormula = async (plantSizeFormulaFactor) => {
  const { data } = await client.put('/admin/sizing-formula', { plantSizeFormulaFactor });
  return data;
};
