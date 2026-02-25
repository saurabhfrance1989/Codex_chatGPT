const round = (value, decimals = 2) => Number(value.toFixed(decimals));

export const calculateSystemSizing = ({
  monthlyBill,
  sanctionLoadKw,
  shadowFreeAreaSqft,
  panelWattage = 550,
  plantSizeFormulaFactor = 120,
}) => {
  const recommendedPlantSizeKw = Math.max(1, monthlyBill / plantSizeFormulaFactor);
  const numberOfPanels = Math.ceil((recommendedPlantSizeKw * 1000) / panelWattage);
  const inverterCapacityKw = Math.ceil(recommendedPlantSizeKw * 0.9 * 10) / 10;
  const requiredAreaSqft = recommendedPlantSizeKw * 100;
  const roofUtilizationPct = shadowFreeAreaSqft ? Math.min((requiredAreaSqft / shadowFreeAreaSqft) * 100, 100) : 0;

  return {
    recommendedPlantSizeKw: round(Math.min(recommendedPlantSizeKw, sanctionLoadKw || recommendedPlantSizeKw)),
    numberOfPanels,
    inverterCapacityKw: round(inverterCapacityKw, 1),
    roofUtilizationPct: round(roofUtilizationPct),
    requiredAreaSqft: round(requiredAreaSqft),
  };
};

export const calculateProjectCost = ({ plantSizeKw, pricing }) => {
  const watts = plantSizeKw * 1000;
  const componentCosts = {
    panels: watts * pricing.panelsPerWatt,
    inverter: watts * pricing.inverterPerWatt,
    structure: watts * pricing.structurePerWatt,
    wiring: watts * pricing.wiringPerWatt,
    installation: watts * pricing.installationPerWatt,
    netMetering: pricing.netMeteringFlat,
    miscellaneous: pricing.miscFlat,
  };

  const totalProjectCost = Object.values(componentCosts).reduce((sum, value) => sum + value, 0);
  return { componentCosts, totalProjectCost: round(totalProjectCost) };
};

export const calculateSubsidy = ({ plantSizeKw, slabs }) => {
  const eligible = slabs
    .filter((slab) => plantSizeKw >= slab.minKw && plantSizeKw <= slab.maxKw)
    .sort((a, b) => b.maxKw - a.maxKw)[0];

  const subsidyAmount = eligible ? eligible.subsidyAmount : 0;
  return {
    subsidyAmount,
    netPayableAmount: (projectCost) => round(projectCost - subsidyAmount),
  };
};

export const calculateEmi = ({ principal, annualInterestRate, tenureMonths, downPayment }) => {
  const loanAmount = Math.max(principal - downPayment, 0);
  const monthlyRate = annualInterestRate / 12 / 100;

  if (monthlyRate === 0) {
    return {
      loanAmount: round(loanAmount),
      monthlyEmi: round(loanAmount / tenureMonths),
    };
  }

  const factor = Math.pow(1 + monthlyRate, tenureMonths);
  const monthlyEmi = (loanAmount * monthlyRate * factor) / (factor - 1);

  return {
    loanAmount: round(loanAmount),
    monthlyEmi: round(monthlyEmi),
  };
};

export const calculateSavings = ({
  plantSizeKw,
  tariffPerKwh,
  tariffEscalationPct,
  maintenancePerYear,
  inverterReplacementYear,
  inverterReplacementCost,
  analysisYears = 25,
  systemCost,
}) => {
  const annualGeneration = plantSizeKw * 1400;
  const yearly = [];
  let cumulativeSavings = 0;

  for (let year = 1; year <= analysisYears; year += 1) {
    const tariff = tariffPerKwh * Math.pow(1 + tariffEscalationPct / 100, year - 1);
    const grossSavings = annualGeneration * tariff;
    const inverterCost = year === inverterReplacementYear ? inverterReplacementCost : 0;
    const netSavings = grossSavings - maintenancePerYear - inverterCost;
    cumulativeSavings += netSavings;

    yearly.push({
      year,
      tariff: round(tariff),
      grossSavings: round(grossSavings),
      netSavings: round(netSavings),
      cumulativeSavings: round(cumulativeSavings),
    });
  }

  const paybackYear = yearly.find((row) => row.cumulativeSavings >= systemCost)?.year || null;
  const totalSavings = yearly[yearly.length - 1].cumulativeSavings - systemCost;
  const roiPct = (totalSavings / systemCost) * 100;

  return {
    annualGeneration: round(annualGeneration),
    paybackYear,
    totalSavings: round(totalSavings),
    roiPct: round(roiPct),
    yearly,
  };
};
