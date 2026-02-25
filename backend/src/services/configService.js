import { pool } from '../config/db.js';

const defaultPricing = {
  name: 'Default',
  panelsPerWatt: 18,
  inverterPerWatt: 4,
  structurePerWatt: 3,
  wiringPerWatt: 2.5,
  installationPerWatt: 3.5,
  netMeteringFlat: 12000,
  miscFlat: 10000,
};

const defaultSubsidySlabs = [
  { minKw: 1, maxKw: 1.99, subsidyAmount: 30000 },
  { minKw: 2, maxKw: 2.99, subsidyAmount: 60000 },
  { minKw: 3, maxKw: 100, subsidyAmount: 78000 },
];

export const getFormulaFactor = async () => {
  const { rows } = await pool.query("SELECT value FROM app_settings WHERE key = 'plant_size_formula_factor'");
  return rows[0] ? Number(rows[0].value) : 120;
};

export const getDefaultPricing = async () => {
  const { rows } = await pool.query('SELECT * FROM pricing_profiles WHERE is_default = true ORDER BY updated_at DESC LIMIT 1');
  if (!rows[0]) return defaultPricing;
  const row = rows[0];
  return {
    name: row.name,
    panelsPerWatt: Number(row.panels_per_watt),
    inverterPerWatt: Number(row.inverter_per_watt),
    structurePerWatt: Number(row.structure_per_watt),
    wiringPerWatt: Number(row.wiring_per_watt),
    installationPerWatt: Number(row.installation_per_watt),
    netMeteringFlat: Number(row.net_metering_flat),
    miscFlat: Number(row.misc_flat),
  };
};

export const getActiveSubsidySlabs = async () => {
  const { rows } = await pool.query(`
    SELECT min_kw, max_kw, subsidy_amount
    FROM subsidy_slabs
    WHERE (effective_to IS NULL OR effective_to >= CURRENT_DATE)
      AND effective_from <= CURRENT_DATE
    ORDER BY min_kw ASC
  `);

  if (rows.length === 0) return defaultSubsidySlabs;
  return rows.map((row) => ({ minKw: Number(row.min_kw), maxKw: Number(row.max_kw), subsidyAmount: Number(row.subsidy_amount) }));
};
