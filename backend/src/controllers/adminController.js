import { pool } from '../config/db.js';
import { pricingProfileSchema, sizingFormulaSchema, subsidySlabsSchema } from '../utils/validators.js';

export const getPricingProfiles = async (req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT * FROM pricing_profiles ORDER BY is_default DESC, updated_at DESC');
    return res.json(rows);
  } catch (error) {
    return next(error);
  }
};

export const upsertPricingProfile = async (req, res, next) => {
  try {
    const payload = pricingProfileSchema.parse(req.body);

    if (payload.isDefault) {
      await pool.query('UPDATE pricing_profiles SET is_default = false WHERE is_default = true');
    }

    const { rows } = await pool.query(
      `INSERT INTO pricing_profiles
      (name, panels_per_watt, inverter_per_watt, structure_per_watt, wiring_per_watt, installation_per_watt, net_metering_flat, misc_flat, is_default)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING *`,
      [
        payload.name,
        payload.panelsPerWatt,
        payload.inverterPerWatt,
        payload.structurePerWatt,
        payload.wiringPerWatt,
        payload.installationPerWatt,
        payload.netMeteringFlat,
        payload.miscFlat,
        payload.isDefault || false,
      ],
    );

    return res.status(201).json(rows[0]);
  } catch (error) {
    return next(error);
  }
};

export const getSubsidySlabs = async (req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT * FROM subsidy_slabs ORDER BY min_kw ASC, effective_from DESC');
    return res.json(rows);
  } catch (error) {
    return next(error);
  }
};

export const replaceSubsidySlabs = async (req, res, next) => {
  const client = await pool.connect();
  try {
    const payload = subsidySlabsSchema.parse(req.body);
    await client.query('BEGIN');
    await client.query("UPDATE subsidy_slabs SET effective_to = CURRENT_DATE - INTERVAL '1 day' WHERE effective_to IS NULL");

    for (const slab of payload.slabs) {
      await client.query(
        'INSERT INTO subsidy_slabs (min_kw, max_kw, subsidy_amount, effective_from) VALUES ($1,$2,$3,CURRENT_DATE)',
        [slab.minKw, slab.maxKw, slab.subsidyAmount],
      );
    }

    await client.query('COMMIT');
    return res.status(201).json({ message: 'Subsidy slabs updated' });
  } catch (error) {
    await client.query('ROLLBACK');
    return next(error);
  } finally {
    client.release();
  }
};

export const getSizingFormula = async (req, res, next) => {
  try {
    const { rows } = await pool.query("SELECT value FROM app_settings WHERE key = 'plant_size_formula_factor'");
    return res.json({ plantSizeFormulaFactor: rows[0] ? Number(rows[0].value) : 120 });
  } catch (error) {
    return next(error);
  }
};

export const updateSizingFormula = async (req, res, next) => {
  try {
    const payload = sizingFormulaSchema.parse(req.body);
    await pool.query(
      `INSERT INTO app_settings (key, value)
       VALUES ('plant_size_formula_factor', $1)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
      [String(payload.plantSizeFormulaFactor)],
    );

    return res.json(payload);
  } catch (error) {
    return next(error);
  }
};
