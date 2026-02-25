import { pool } from '../config/db.js';
import {
  calculateEmi,
  calculateProjectCost,
  calculateSavings,
  calculateSubsidy,
  calculateSystemSizing,
} from '../services/calculationEngine.js';
import { getActiveSubsidySlabs, getDefaultPricing, getFormulaFactor } from '../services/configService.js';
import { createProposalPdf } from '../services/pdfService.js';
import { idSchema, proposalRequestSchema } from '../utils/validators.js';
import { HttpError } from '../utils/httpError.js';

const buildProposal = async (payload) => {
  const pricing = await getDefaultPricing();
  const subsidySlabs = await getActiveSubsidySlabs();
  const formulaFactor = await getFormulaFactor();

  const sizing = calculateSystemSizing({
    monthlyBill: payload.lead.monthlyBillAmount,
    sanctionLoadKw: payload.lead.sanctionLoadKw,
    shadowFreeAreaSqft: payload.lead.shadowFreeAreaSqft,
    plantSizeFormulaFactor: formulaFactor,
  });

  const cost = calculateProjectCost({
    plantSizeKw: sizing.recommendedPlantSizeKw,
    pricing,
  });

  const subsidy = calculateSubsidy({
    plantSizeKw: sizing.recommendedPlantSizeKw,
    slabs: subsidySlabs,
  });

  const netPayable = subsidy.netPayableAmount(cost.totalProjectCost);

  const emi = calculateEmi({
    principal: netPayable,
    annualInterestRate: payload.finance.interestRatePct,
    tenureMonths: payload.finance.loanTenureMonths,
    downPayment: payload.finance.downPayment,
  });

  const savings = calculateSavings({
    plantSizeKw: sizing.recommendedPlantSizeKw,
    tariffPerKwh: payload.finance.tariffPerKwh,
    tariffEscalationPct: payload.finance.tariffEscalationPct,
    maintenancePerYear: payload.finance.maintenancePerYear,
    inverterReplacementYear: payload.finance.inverterReplacementYear,
    inverterReplacementCost: payload.finance.inverterReplacementCost,
    systemCost: netPayable,
  });

  return { sizing, cost, subsidy: { subsidyAmount: subsidy.subsidyAmount }, netPayable, emi, savings };
};

export const createProposal = async (req, res, next) => {
  const client = await pool.connect();
  try {
    const parsed = proposalRequestSchema.parse(req.body);
    const output = await buildProposal(parsed);

    await client.query('BEGIN');

    const leadInsert = await client.query(
      `INSERT INTO leads
      (customer_name, mobile_number, email, address, city, state, discom, monthly_bill_amount, sanction_load_kw, connection_type, roof_type, shadow_free_area_sqft, roof_direction, tilt_angle, floors, power_cut_hours, google_map_link, created_by)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
      RETURNING id`,
      [
        parsed.lead.customerName,
        parsed.lead.mobileNumber,
        parsed.lead.email,
        parsed.lead.address,
        parsed.lead.city,
        parsed.lead.state,
        parsed.lead.discom,
        parsed.lead.monthlyBillAmount,
        parsed.lead.sanctionLoadKw,
        parsed.lead.connectionType,
        parsed.lead.roofType,
        parsed.lead.shadowFreeAreaSqft,
        parsed.lead.roofDirection,
        parsed.lead.tiltAngle,
        parsed.lead.floors,
        parsed.lead.powerCutHours,
        parsed.lead.googleMapLink || null,
        req.user.sub,
      ],
    );

    const leadId = leadInsert.rows[0].id;
    const proposalCode = `SP-${Date.now()}`;

    const proposalInsert = await client.query(
      `INSERT INTO proposals
      (lead_id, sales_user_id, proposal_code, plant_size_kw, panel_count, inverter_capacity_kw, roof_utilization_pct, project_cost, subsidy_amount, net_payable, emi_monthly, annual_generation_kwh, payback_year, roi_pct, total_savings_25y)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
      RETURNING id, proposal_code, status, created_at`,
      [
        leadId,
        req.user.sub,
        proposalCode,
        output.sizing.recommendedPlantSizeKw,
        output.sizing.numberOfPanels,
        output.sizing.inverterCapacityKw,
        output.sizing.roofUtilizationPct,
        output.cost.totalProjectCost,
        output.subsidy.subsidyAmount,
        output.netPayable,
        output.emi.monthlyEmi,
        output.savings.annualGeneration,
        output.savings.paybackYear,
        output.savings.roiPct,
        output.savings.totalSavings,
      ],
    );

    await client.query('COMMIT');

    return res.status(201).json({
      proposal: proposalInsert.rows[0],
      lead: parsed.lead,
      ...output,
    });
  } catch (error) {
    await client.query('ROLLBACK');
    return next(error);
  } finally {
    client.release();
  }
};

export const getProposalById = async (req, res, next) => {
  try {
    const proposalId = idSchema.parse(req.params.id);
    const { rows } = await pool.query(
      `SELECT p.*, l.customer_name, l.mobile_number, l.email, l.address, l.city, l.state, l.discom
      FROM proposals p
      JOIN leads l ON l.id = p.lead_id
      WHERE p.id = $1`,
      [proposalId],
    );

    if (!rows[0]) throw new HttpError(404, 'Proposal not found');
    return res.json(rows[0]);
  } catch (error) {
    return next(error);
  }
};

export const downloadProposalPdf = async (req, res, next) => {
  try {
    const parsed = proposalRequestSchema.parse(req.body);
    const output = await buildProposal(parsed);
    const pdfBuffer = await createProposalPdf({ lead: parsed.lead, ...output });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=solar-proposal.pdf');
    return res.send(pdfBuffer);
  } catch (error) {
    return next(error);
  }
};
