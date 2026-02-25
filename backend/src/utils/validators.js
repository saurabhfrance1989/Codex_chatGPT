import { z } from 'zod';

export const idSchema = z.string().uuid();

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

export const leadSchema = z.object({
  customerName: z.string().min(2),
  mobileNumber: z.string().min(10),
  email: z.string().email(),
  address: z.string().min(5),
  city: z.string().min(2),
  state: z.string().min(2),
  discom: z.string().min(2),
  monthlyBillAmount: z.number().positive(),
  sanctionLoadKw: z.number().positive(),
  connectionType: z.enum(['residential', 'commercial']),
  roofType: z.enum(['rcc', 'tin', 'ground']),
  shadowFreeAreaSqft: z.number().nonnegative(),
  roofDirection: z.string().min(2),
  tiltAngle: z.number().nonnegative(),
  floors: z.number().int().nonnegative(),
  powerCutHours: z.number().nonnegative(),
  googleMapLink: z.union([z.literal(''), z.string().url()]).optional(),
});

export const financeSchema = z.object({
  downPayment: z.number().nonnegative(),
  loanTenureMonths: z.number().int().positive(),
  interestRatePct: z.number().nonnegative(),
  tariffPerKwh: z.number().positive(),
  tariffEscalationPct: z.number().nonnegative(),
  maintenancePerYear: z.number().nonnegative(),
  inverterReplacementYear: z.number().int().positive(),
  inverterReplacementCost: z.number().nonnegative(),
});

export const proposalRequestSchema = z.object({
  lead: leadSchema,
  finance: financeSchema,
});

export const pricingProfileSchema = z.object({
  name: z.string().min(2),
  panelsPerWatt: z.number().positive(),
  inverterPerWatt: z.number().nonnegative(),
  structurePerWatt: z.number().nonnegative(),
  wiringPerWatt: z.number().nonnegative(),
  installationPerWatt: z.number().nonnegative(),
  netMeteringFlat: z.number().nonnegative(),
  miscFlat: z.number().nonnegative(),
  isDefault: z.boolean().optional(),
});

export const subsidySlabSchema = z.object({
  minKw: z.number().nonnegative(),
  maxKw: z.number().positive(),
  subsidyAmount: z.number().nonnegative(),
});

export const subsidySlabsSchema = z.object({
  slabs: z.array(subsidySlabSchema).min(1),
});

export const sizingFormulaSchema = z.object({
  plantSizeFormulaFactor: z.number().positive(),
});
