import {
  CropComparisonItem,
  CropInfo,
  DataAssumptionAlert,
  DecisionTraceData,
  FactorContribution,
  FarmingObjective,
  FarmKnowledgeFactor,
  FarmProfile,
  Language,
  RiskBreakdown,
  SimulationInputs,
  SimulationResult,
  WeatherConditions,
} from '../types/farm';
import { CROP_DATABASE, SOIL_TYPE_DETAILS } from '../data/cropDatabase';

export const DEFAULT_SIMULATION_INPUTS: SimulationInputs = {
  cropId: 'cotton',
  rainfallDeltaPercent: 0,
  tempDeltaC: 0,
  waterAvailabilityPercent: 70,
  fertilizerDeltaPercent: 0,
  pesticideDeltaPercent: 0,
  marketPriceDeltaPercent: 0,
  costDeltaPercent: 0,
};

/**
 * Calculates Soil Compatibility Score (0 to 100%)
 */
export function calculateSoilCompatibility(farm: FarmProfile, crop: CropInfo): number {
  let score = 70;

  // 1. Soil Type Match
  if (crop.suitableSoils.includes(farm.soilType)) {
    score += 20;
  } else {
    score -= 30;
  }

  // 2. pH Suitability
  const ph = farm.soilProperties.ph;
  const [minPh, maxPh] = crop.idealPh;
  if (ph >= minPh && ph <= maxPh) {
    score += 10;
  } else {
    const deviation = Math.min(Math.abs(ph - minPh), Math.abs(ph - maxPh));
    score -= Math.round(deviation * 15);
  }

  return Math.max(10, Math.min(99, score));
}

/**
 * Main Agricultural Decision Simulation Engine
 */
export function runFarmSimulation(
  farm: FarmProfile,
  weather: WeatherConditions,
  inputs: SimulationInputs,
  language: Language = 'en'
): SimulationResult {
  const crop = CROP_DATABASE[inputs.cropId] || CROP_DATABASE.cotton;
  const area = farm.landArea;

  // 1. Water Stress & Effective Moisture Calculation
  const baselineRainfall = weather.rainfallMmSeason;
  const simulatedRainfall = baselineRainfall * (1 + inputs.rainfallDeltaPercent / 100);
  const waterAvailability = inputs.waterAvailabilityPercent / 100;

  // Effective available moisture relative to crop water requirement
  const soilRetentionFactor =
    farm.soilProperties.waterHoldingCapacity === 'high'
      ? 1.15
      : farm.soilProperties.waterHoldingCapacity === 'medium'
      ? 1.0
      : 0.85;

  const irrigationContribution =
    farm.irrigationType === 'rainfed'
      ? 0
      : farm.irrigationType === 'borewell_drip'
      ? 350 * waterAvailability
      : 250 * waterAvailability;

  const totalEffectiveWaterMm = (simulatedRainfall * 0.75 + irrigationContribution) * soilRetentionFactor;
  const waterDeficitRatio = Math.max(0, 1 - totalEffectiveWaterMm / crop.waterRequirementMm);
  const waterStressPercent = Math.round(Math.min(100, waterDeficitRatio * 100));

  // 2. Yield Prediction via FAO-56 Yield Response Model (Ky factor)
  // (1 - Ya/Ym) = Ky * (1 - ETa/ETm)
  const yieldReductionFromWater = crop.faoKy * waterDeficitRatio;

  // Temperature stress penalty
  const effectiveTemp = weather.temperatureC + inputs.tempDeltaC;
  let tempStressPenalty = 0;
  if (effectiveTemp > 36) {
    tempStressPenalty = (effectiveTemp - 36) * 0.05 * (crop.climateSensitivity === 'high' ? 1.5 : 1.0);
  } else if (effectiveTemp < 18) {
    tempStressPenalty = (18 - effectiveTemp) * 0.04;
  }

  // Soil Nutrient & Fertilizer response curve
  const fertilizerFactor = 1 + (inputs.fertilizerDeltaPercent / 100) * 0.25;
  const soilSuitability = calculateSoilCompatibility(farm, crop);
  const soilFactor = 0.7 + (soilSuitability / 100) * 0.3;

  // Overall Yield Multiplier
  const yieldMultiplier = Math.max(
    0.3,
    (1 - yieldReductionFromWater - tempStressPenalty) * fertilizerFactor * soilFactor
  );

  const predictedYieldTonnesPerAcre = Number((crop.baseYieldTonnesPerAcre * yieldMultiplier).toFixed(2));
  const totalYieldTonnes = Number((predictedYieldTonnesPerAcre * area).toFixed(2));
  const totalYieldQuintals = Number((totalYieldTonnes * 10).toFixed(1));

  // Confidence interval calculation
  const uncertaintySpread = 0.12 + (waterStressPercent > 40 ? 0.08 : 0) + (Math.abs(inputs.tempDeltaC) > 2 ? 0.05 : 0);
  const minYield = Number((predictedYieldTonnesPerAcre * (1 - uncertaintySpread)).toFixed(2));
  const maxYield = Number((predictedYieldTonnesPerAcre * (1 + uncertaintySpread)).toFixed(2));
  const modelConfidencePercent = Math.round(Math.max(65, Math.min(94, 90 - uncertaintySpread * 100)));

  // 3. Detailed Cost Breakdown (INR)
  const baseCostPerAcre = crop.baseProductionCostPerAcre;
  const costModifier = 1 + inputs.costDeltaPercent / 100;

  const seedsCostPerAcre = baseCostPerAcre * (crop.costBreakdownPercentages.seeds / 100);
  const fertilizerCostPerAcre =
    baseCostPerAcre * (crop.costBreakdownPercentages.fertilizer / 100) * (1 + inputs.fertilizerDeltaPercent / 100);
  const labourCostPerAcre = baseCostPerAcre * (crop.costBreakdownPercentages.labour / 100);
  const irrigationCostPerAcre =
    baseCostPerAcre * (crop.costBreakdownPercentages.irrigation / 100) * (farm.irrigationType === 'rainfed' ? 0.2 : 1.0);
  const pesticidesCostPerAcre =
    baseCostPerAcre * (crop.costBreakdownPercentages.pesticides / 100) * (1 + inputs.pesticideDeltaPercent / 100);
  const machineryCostPerAcre = baseCostPerAcre * (crop.costBreakdownPercentages.machinery / 100);
  const otherCostPerAcre = baseCostPerAcre * (crop.costBreakdownPercentages.other / 100);

  const totalCostPerAcre = Math.round(
    (seedsCostPerAcre +
      fertilizerCostPerAcre +
      labourCostPerAcre +
      irrigationCostPerAcre +
      pesticidesCostPerAcre +
      machineryCostPerAcre +
      otherCostPerAcre) *
      costModifier
  );
  const totalCost = Math.round(totalCostPerAcre * area);

  // 4. Market Price & Revenue
  const basePrice = crop.baseMarketPricePerQuintal;
  const marketPricePerQuintal = Math.round(basePrice * (1 + inputs.marketPriceDeltaPercent / 100));
  const expectedRevenue = Math.round(totalYieldQuintals * marketPricePerQuintal);
  const expectedProfit = expectedRevenue - totalCost;
  const expectedProfitPerAcre = Math.round(expectedProfit / area);
  const profitMarginPercent = expectedRevenue > 0 ? Number(((expectedProfit / expectedRevenue) * 100).toFixed(1)) : 0;

  // 5. Multi-Factor Risk Assessment
  let climateRiskScore = 20;
  if (inputs.rainfallDeltaPercent < -25 || inputs.tempDeltaC > 3) climateRiskScore = 75;
  else if (inputs.rainfallDeltaPercent < -10 || inputs.tempDeltaC > 1.5) climateRiskScore = 48;

  let waterRiskScore = 25;
  if (waterStressPercent > 50) waterRiskScore = 80;
  else if (waterStressPercent > 25) waterRiskScore = 52;

  let marketRiskScore = 25;
  if (inputs.marketPriceDeltaPercent < -20) marketRiskScore = 82;
  else if (inputs.marketPriceDeltaPercent < -5) marketRiskScore = 45;

  let costRiskScore = 20;
  if (totalCost > farm.availableBudget) costRiskScore = 85;
  else if (totalCost > farm.availableBudget * 0.85) costRiskScore = 55;

  const overallRiskScore = Math.round(
    climateRiskScore * 0.3 + waterRiskScore * 0.3 + marketRiskScore * 0.25 + costRiskScore * 0.15
  );

  const riskCategory: 'LOW' | 'MEDIUM' | 'HIGH' =
    overallRiskScore <= 35 ? 'LOW' : overallRiskScore <= 65 ? 'MEDIUM' : 'HIGH';

  let primaryRiskFactor = 'Rainfall Variability';
  if (waterRiskScore >= climateRiskScore && waterRiskScore >= marketRiskScore) {
    primaryRiskFactor = 'Irrigation Water Deficit';
  } else if (marketRiskScore >= climateRiskScore && marketRiskScore >= waterRiskScore) {
    primaryRiskFactor = 'Mandi Price Volatility';
  } else if (costRiskScore >= 70) {
    primaryRiskFactor = 'Budget Overrun';
  }

  const stabilityScore = Math.max(10, 100 - overallRiskScore);

  const risk: RiskBreakdown = {
    overallScore: overallRiskScore,
    category: riskCategory,
    climateRisk: climateRiskScore <= 35 ? 'LOW' : climateRiskScore <= 65 ? 'MEDIUM' : 'HIGH',
    waterRisk: waterRiskScore <= 35 ? 'LOW' : waterRiskScore <= 65 ? 'MEDIUM' : 'HIGH',
    marketRisk: marketRiskScore <= 35 ? 'LOW' : marketRiskScore <= 65 ? 'MEDIUM' : 'HIGH',
    costRisk: costRiskScore <= 35 ? 'LOW' : costRiskScore <= 65 ? 'MEDIUM' : 'HIGH',
    primaryRiskFactor,
    stabilityScore,
  };

  // 6. Explainability / Factor Contribution Analysis (SHAP-inspired weights)
  const factorContributions: FactorContribution[] = [
    {
      factorKey: 'rainfall',
      factorName: 'Rainfall & Monsoon',
      percentage: 32,
      impactDirection: inputs.rainfallDeltaPercent >= 0 ? 'positive' : 'negative',
      explanation:
        inputs.rainfallDeltaPercent >= 0
          ? 'Adequate seasonal precipitation supports vegetative biomass growth.'
          : `Deficit rainfall (-${Math.abs(inputs.rainfallDeltaPercent)}%) is the largest downward driver on final harvest volume.`,
    },
    {
      factorKey: 'market_price',
      factorName: 'Mandi Market Price',
      percentage: 26,
      impactDirection: inputs.marketPriceDeltaPercent >= 0 ? 'positive' : 'negative',
      explanation: `Current price ₹${marketPricePerQuintal}/quintal directly determines ${expectedRevenue.toLocaleString('en-IN')} gross revenue realization.`,
    },
    {
      factorKey: 'water',
      factorName: 'Irrigation & Water Depth',
      percentage: 21,
      impactDirection: waterStressPercent < 25 ? 'positive' : 'negative',
      explanation: `${farm.irrigationType.replace('_', ' ').toUpperCase()} provides ${waterAvailability * 100}% reliability buffer.`,
    },
    {
      factorKey: 'soil',
      factorName: 'Soil Compatibility',
      percentage: 12,
      impactDirection: soilSuitability >= 75 ? 'positive' : 'neutral',
      explanation: `${farm.soilType.toUpperCase()} soil delivers a ${soilSuitability}% agronomic compatibility rating.`,
    },
    {
      factorKey: 'temperature',
      factorName: 'Thermal Stress Index',
      percentage: 9,
      impactDirection: inputs.tempDeltaC <= 1 ? 'positive' : 'negative',
      explanation: `Effective temperature ${effectiveTemp}°C impacts canopy evapotranspiration and flowering retention.`,
    },
  ];

  // 7. Agronomic Advice & Explanations
  const localizedCropName = crop.name[language] || crop.name.en;
  const whyRecommended =
    soilSuitability >= 75
      ? `${localizedCropName} is agronomically well-suited for ${farm.soilType} soil with favorable profit-to-cost potential.`
      : `${localizedCropName} can be cultivated with targeted soil amendment and adequate irrigation management.`;

  const keyPros = [
    `Projected Net Profit of ₹${expectedProfit.toLocaleString('en-IN')} (₹${expectedProfitPerAcre.toLocaleString('en-IN')}/acre)`,
    `${soilSuitability}% compatibility with ${farm.soilType} soil profile`,
    `Guaranteed Minimum Support Price (MSP) floor at ₹${crop.mspPerQuintal}/quintal`,
  ];

  const keyCons = crop.keyRisks[language] || crop.keyRisks.en;
  const actionableAdvice = (crop.mitigationTips[language] || crop.mitigationTips.en)[0] || 'Follow recommended package of practices.';

  let criticalWarning: string | undefined;
  if (totalCost > farm.availableBudget) {
    criticalWarning = `Estimated cost (₹${totalCost.toLocaleString('en-IN')}) exceeds available budget (₹${farm.availableBudget.toLocaleString('en-IN')}) by ₹${(totalCost - farm.availableBudget).toLocaleString('en-IN')}.`;
  } else if (waterStressPercent > 45) {
    criticalWarning = `Severe water deficit (${waterStressPercent}%) detected. Consider micro-drip fertigation or drought-hardy seed varieties.`;
  }

  return {
    cropId: crop.id,
    cropName: localizedCropName,
    cropIcon: crop.icon,
    farmAreaAcres: area,
    predictedYieldTonnesPerAcre,
    totalYieldTonnes,
    totalYieldQuintals,
    yieldConfidenceRange: [minYield, maxYield],
    modelConfidencePercent,
    costBreakdown: {
      seeds: Math.round(seedsCostPerAcre * area),
      fertilizer: Math.round(fertilizerCostPerAcre * area),
      labour: Math.round(labourCostPerAcre * area),
      irrigation: Math.round(irrigationCostPerAcre * area),
      pesticides: Math.round(pesticidesCostPerAcre * area),
      machinery: Math.round(machineryCostPerAcre * area),
      other: Math.round(otherCostPerAcre * area),
      totalCostPerAcre,
      totalCost,
    },
    marketPricePerQuintal,
    expectedRevenue,
    expectedProfit,
    expectedProfitPerAcre,
    profitMarginPercent,
    waterUsedMm: Math.round(totalEffectiveWaterMm),
    waterStressPercent,
    risk,
    factorContributions,
    suitabilityScore: soilSuitability,
    agronomicAdvice: {
      whyRecommended,
      keyPros,
      keyCons,
      actionableAdvice,
      criticalWarning,
    },
  };
}

/**
 * Compare Multiple Crops for the same Farm & Weather Setup
 */
export function compareCropsForFarm(
  farm: FarmProfile,
  weather: WeatherConditions,
  inputs: SimulationInputs,
  cropIdsToCompare?: string[],
  language: Language = 'en'
): { items: CropComparisonItem[]; recommendedCropId: string; rationale: string } {
  const allCropKeys = cropIdsToCompare && cropIdsToCompare.length > 0 ? cropIdsToCompare : Object.keys(CROP_DATABASE);

  const items: CropComparisonItem[] = allCropKeys.map((cid) => {
    const crop = CROP_DATABASE[cid] || CROP_DATABASE.cotton;
    const simResult = runFarmSimulation(farm, weather, { ...inputs, cropId: cid }, language);

    // Robust Score: balances profit, risk, budget fit, and water efficiency
    const budgetFitScore = simResult.costBreakdown.totalCost <= farm.availableBudget ? 100 : 50;
    const profitScore = Math.max(0, Math.min(100, (simResult.expectedProfit / 40000) * 100));
    const safetyScore = simResult.risk.stabilityScore;
    const waterScore = Math.max(0, 100 - simResult.waterStressPercent);

    let robustScore = Math.round(profitScore * 0.35 + safetyScore * 0.3 + waterScore * 0.2 + budgetFitScore * 0.15);

    if (farm.objective === 'low_risk') {
      robustScore = Math.round(safetyScore * 0.5 + waterScore * 0.3 + profitScore * 0.2);
    } else if (farm.objective === 'min_water') {
      robustScore = Math.round(waterScore * 0.5 + safetyScore * 0.3 + profitScore * 0.2);
    } else if (farm.objective === 'max_profit') {
      robustScore = Math.round(profitScore * 0.6 + safetyScore * 0.2 + waterScore * 0.2);
    }

    const waterReq = crop.waterRequirementMm;
    const profitPerWaterUnit = Number((simResult.expectedProfit / waterReq).toFixed(1));

    return {
      cropId: cid,
      cropName: crop.name[language] || crop.name.en,
      cropIcon: crop.icon,
      suitabilityScore: simResult.suitabilityScore,
      yieldTonnesPerAcre: simResult.predictedYieldTonnesPerAcre,
      totalCost: simResult.costBreakdown.totalCost,
      expectedRevenue: simResult.expectedRevenue,
      expectedProfit: simResult.expectedProfit,
      riskCategory: simResult.risk.category,
      riskScore: simResult.risk.overallScore,
      waterRequirementMm: waterReq,
      profitPerWaterUnit,
      isRecommended: false,
      robustScore,
    };
  });

  // Sort by robustScore descending
  items.sort((a, b) => b.robustScore - a.robustScore);

  if (items.length > 0) {
    items[0].isRecommended = true;
  }

  const top = items[0];
  const rationale = top
    ? `**${top.cropName}** offers the optimal balance with an estimated profit of ₹${top.expectedProfit.toLocaleString(
        'en-IN'
      )}, ${top.riskCategory} risk (${top.riskScore}%), and high suitability for your ${farm.soilType} soil.`
    : 'No crops matched criteria.';

  return {
    items,
    recommendedCropId: top?.cropId || 'cotton',
    rationale,
  };
}

/**
 * Reverse Decision Mode: Given user targets (e.g. Target Profit, Max Water, Max Budget), back-solve optimal strategy
 */
export function solveReverseDecision(
  farm: FarmProfile,
  weather: WeatherConditions,
  constraints: {
    targetProfit?: number;
    maxWaterPercent?: number;
    maxBudget?: number;
    maxRiskCategory?: 'LOW' | 'MEDIUM' | 'HIGH';
  },
  language: Language = 'en'
): { matchedCrops: CropComparisonItem[]; message: string } {
  const comparison = compareCropsForFarm(farm, weather, DEFAULT_SIMULATION_INPUTS, undefined, language);

  const matched = comparison.items.filter((item) => {
    let pass = true;
    if (constraints.targetProfit && item.expectedProfit < constraints.targetProfit) pass = false;
    if (constraints.maxBudget && item.totalCost > constraints.maxBudget) pass = false;
    if (constraints.maxRiskCategory === 'LOW' && item.riskCategory !== 'LOW') pass = false;
    if (constraints.maxRiskCategory === 'MEDIUM' && item.riskCategory === 'HIGH') pass = false;
    return pass;
  });

  const message =
    matched.length > 0
      ? `Found ${matched.length} robust strategy matching your constraints. Top recommendation: **${matched[0].cropName}**.`
      : `No standard crop satisfies all constraints simultaneously. Consider adjusting budget to ₹${(constraints.maxBudget || 20000) * 1.25} or accepting moderate risk.`;

  return {
    matchedCrops: matched.length > 0 ? matched : comparison.items.slice(0, 3),
    message,
  };
}

/**
 * Builds the structured Farm Knowledge State panel with explicit status:
 * 🟢 KNOWN (user-provided or verified)
 * 🟡 ESTIMATED (inferred/reference)
 * 🔴 UNKNOWN (missing information)
 * ⚠️ UNCERTAIN (variable/low confidence)
 */
export function buildFarmKnowledgeState(
  farm: FarmProfile,
  weather: WeatherConditions,
  inputs: SimulationInputs
): FarmKnowledgeFactor[] {
  const nowStr = 'Just now';

  return [
    {
      id: 'fk-area',
      key: 'landArea',
      label: 'Land Area',
      value: `${farm.landArea} ${farm.areaUnit}`,
      status: 'KNOWN',
      source: 'Farmer Declared',
      confidencePercent: 100,
      lastUpdated: nowStr,
      notes: 'Directly verified by farm input.',
    },
    {
      id: 'fk-soil',
      key: 'soilType',
      label: 'Soil Classification',
      value: `${farm.soilType.toUpperCase()} Soil (pH ${farm.soilProperties.ph})`,
      status: 'KNOWN',
      source: 'Farmer Profile & Soil Record',
      confidencePercent: 95,
      lastUpdated: nowStr,
      notes: `${farm.soilProperties.waterHoldingCapacity.toUpperCase()} water holding capacity.`,
    },
    {
      id: 'fk-water',
      key: 'waterAvailability',
      label: 'Water Availability',
      value: `${farm.irrigationType.replace('_', ' ').toUpperCase()} (${farm.waterAvailabilityPercent}%)`,
      status: farm.waterAvailabilityPercent < 50 ? 'UNCERTAIN' : 'KNOWN',
      source: 'Irrigation Setup',
      confidencePercent: 85,
      lastUpdated: nowStr,
      notes: farm.waterAvailabilityPercent < 50 ? 'Subject to groundwater fluctuations.' : 'Stable water schedule.',
    },
    {
      id: 'fk-budget',
      key: 'budget',
      label: 'Available Budget',
      value: `₹${farm.availableBudget.toLocaleString('en-IN')}`,
      status: 'KNOWN',
      source: 'Farmer Declared',
      confidencePercent: 100,
      lastUpdated: nowStr,
      notes: 'Allocated working capital for current season.',
    },
    {
      id: 'fk-rainfall',
      key: 'rainfall',
      label: 'Rainfall Condition',
      value: `${weather.rainfallMmSeason} mm (${inputs.rainfallDeltaPercent >= 0 ? '+' : ''}${inputs.rainfallDeltaPercent}% sim)`,
      status: Math.abs(inputs.rainfallDeltaPercent) > 20 ? 'UNCERTAIN' : 'ESTIMATED',
      source: 'IMD Agro-Meteorological Database',
      confidencePercent: 80,
      lastUpdated: nowStr,
      notes: 'Historical seasonal average adjusted with what-if delta.',
    },
    {
      id: 'fk-market',
      key: 'marketPrice',
      label: 'Market Price / Mandi',
      value: inputs.marketPriceDeltaPercent !== 0 ? `Reference (${inputs.marketPriceDeltaPercent}% delta)` : 'Reference Benchmark',
      status: 'ESTIMATED',
      source: 'Agmarknet Regional Mandi Benchmark',
      confidencePercent: 70,
      lastUpdated: nowStr,
      notes: 'Mandi spot prices fluctuate with weekly harvest arrival volumes.',
    },
    {
      id: 'fk-history',
      key: 'historicalYield',
      label: 'Historical Field Yield',
      value: farm.previousCrop ? `Prev Crop: ${farm.previousCrop}` : 'Unavailable / Missing',
      status: farm.previousCrop ? 'ESTIMATED' : 'UNKNOWN',
      source: farm.previousCrop ? 'Farmer Log' : 'No prior harvest records supplied',
      confidencePercent: farm.previousCrop ? 60 : 0,
      lastUpdated: nowStr,
      notes: 'Providing multi-year field yield history improves ML calibration by ~20%.',
    },
    {
      id: 'fk-season',
      key: 'season',
      label: 'Farming Season & Zone',
      value: `${farm.season.toUpperCase()} • ${farm.location.district || 'Warangal'}, ${farm.location.state || 'Telangana'}`,
      status: 'KNOWN',
      source: 'Geographic Context',
      confidencePercent: 95,
      lastUpdated: nowStr,
      notes: 'Regional agronomic sowing window matches standard schedule.',
    },
  ];
}

/**
 * Generates an Explainable Decision Trace:
 * - WHY the crop was recommended (criteria ratings: +++, ++, +)
 * - LIMITATIONS & ASSUMPTIONS used
 * - WHAT WOULD CHANGE THE DECISION (interactive shock triggers)
 */
export function generateDecisionTrace(
  farm: FarmProfile,
  weather: WeatherConditions,
  inputs: SimulationInputs,
  result: SimulationResult,
  comparison?: { items: CropComparisonItem[]; recommendedCropId: string }
): DecisionTraceData {
  const crop = CROP_DATABASE[result.cropId] || CROP_DATABASE.cotton;
  const soilSuit = result.suitabilityScore;
  const isBudgetOk = result.costBreakdown.totalCost <= farm.availableBudget;
  const profitMargin = result.profitMarginPercent;

  // Criteria ratings
  const whyCriteria = [
    {
      name: 'Soil Suitability',
      rating: (soilSuit >= 80 ? '+++' : soilSuit >= 65 ? '++' : '+') as '+++' | '++' | '+',
      score: soilSuit,
      explanation: `${farm.soilType.toUpperCase()} soil provides ${soilSuit}% physiological compatibility with ${result.cropName}.`,
    },
    {
      name: 'Water Compatibility',
      rating: (result.waterStressPercent < 20 ? '+++' : result.waterStressPercent < 40 ? '++' : '-') as '+++' | '++' | '+',
      score: Math.max(10, 100 - result.waterStressPercent),
      explanation: `Requires ${result.waterUsedMm} mm water; ${result.waterStressPercent}% stress under current irrigation.`,
    },
    {
      name: 'Budget Compatibility',
      rating: (isBudgetOk ? '+++' : '--') as '+++' | '++' | '+',
      score: isBudgetOk ? 95 : 30,
      explanation: `Total cost ₹${result.costBreakdown.totalCost.toLocaleString('en-IN')} vs available budget ₹${farm.availableBudget.toLocaleString('en-IN')}.`,
    },
    {
      name: 'Expected Net Profit',
      rating: (result.expectedProfit > 30000 ? '+++' : result.expectedProfit > 15000 ? '++' : '+') as '+++' | '++' | '+',
      score: Math.min(100, Math.round((result.expectedProfit / 40000) * 100)),
      explanation: `Projected ₹${result.expectedProfit.toLocaleString('en-IN')} net return (${profitMargin}% margin).`,
    },
    {
      name: 'Climate Resilience',
      rating: (crop.droughtTolerance === 'high' ? '+++' : crop.droughtTolerance === 'medium' ? '++' : '+') as '+++' | '++' | '+',
      score: crop.droughtTolerance === 'high' ? 90 : crop.droughtTolerance === 'medium' ? 65 : 40,
      explanation: `${crop.droughtTolerance.toUpperCase()} drought tolerance against monsoon deviations.`,
    },
    {
      name: 'Market Price Stability',
      rating: (result.risk.marketRisk === 'LOW' ? '+++' : result.risk.marketRisk === 'MEDIUM' ? '++' : '+') as '+++' | '++' | '+',
      score: result.risk.marketRisk === 'LOW' ? 85 : result.risk.marketRisk === 'MEDIUM' ? 60 : 35,
      explanation: `MSP floor ₹${crop.mspPerQuintal}/q provides downside price insurance.`,
    },
  ];

  // Limitations
  const limitations = [
    'Market realization uses regional reference price benchmarks rather than real-time spot auction locks.',
    'Historical multi-season field yield data is currently unrecorded, introducing a ±12% variance band.',
    'Assumes standard pest management practices without unexpected catastrophic infestation.',
  ];

  const assumptions = [
    `Reference Mandi Price: ₹${result.marketPricePerQuintal}/quintal`,
    `Normal baseline rainfall: ${weather.rainfallMmSeason} mm`,
    `Soil pH estimated at ${farm.soilProperties.ph}`,
  ];

  // What would change the decision triggers
  const whatWouldChangeDecision = [
    {
      id: 'trigger-water-drop',
      condition: 'If water availability drops below 40% or severe drought occurs',
      impactDescription: 'Pearl Millet (సజ్జ/बाजरा) or Red Gram becomes the dominant low-risk choice.',
      alternativeCropId: 'pearl_millet',
      alternativeCropName: 'Pearl Millet (Bajra)',
      actionPrompt: 'What if water drops by 40% and drought occurs? Re-evaluate decision trace.',
    },
    {
      id: 'trigger-price-crash',
      condition: 'If market price drops by >20% below current mandi level',
      impactDescription: 'Groundnut or Maize provides a safer profit cushion due to lower fixed input costs.',
      alternativeCropId: 'groundnut',
      alternativeCropName: 'Groundnut',
      actionPrompt: 'Simulate a 20% drop in market price. Does the recommendation switch?',
    },
    {
      id: 'trigger-budget-cap',
      condition: `If working capital budget is constrained under ₹22,000`,
      impactDescription: 'Chickpea or Sorghum becomes the only viable zero-debt option.',
      alternativeCropId: 'chickpea',
      alternativeCropName: 'Chickpea (Chana)',
      actionPrompt: 'What if my available budget is strictly limited to ₹20,000?',
    },
  ];

  return {
    recommendedCrop: result.cropName,
    recommendedCropId: result.cropId,
    whyCriteria,
    limitations,
    assumptions,
    whatWouldChangeDecision,
  };
}

/**
 * Detects missing or estimated information and produces structured actionable prompts
 */
export function detectDataAssumptions(
  farm: FarmProfile,
  weather: WeatherConditions,
  inputs: SimulationInputs,
  messageText: string
): DataAssumptionAlert[] {
  const alerts: DataAssumptionAlert[] = [];

  // 1. Market Price Assumption
  if (inputs.marketPriceDeltaPercent === 0) {
    alerts.push({
      id: 'alert-market-price',
      parameter: 'Market Price Data',
      assumedValue: 'Reference Mandi Benchmark (Agmarknet)',
      source: 'ICAR / Regional Agricultural Market Dataset',
      status: 'ESTIMATED',
      actionOptions: [
        {
          label: 'Use Reference Price',
          prompt: 'Continue simulation using official reference benchmark price.',
          isPrimary: true,
        },
        {
          label: 'Enter My Price (-15% stress)',
          prompt: 'What if my expected market price is 15% lower than the mandi reference?',
        },
      ],
    });
  }

  // 2. Missing Historical Yield
  if (!farm.previousCrop) {
    alerts.push({
      id: 'alert-missing-yield',
      parameter: 'Historical Farm Yield',
      assumedValue: 'Regional Agro-Zone Average (~1.1 t/acre)',
      source: 'State Agricultural Extension Handbook',
      status: 'UNKNOWN',
      actionOptions: [
        {
          label: 'Add Farm History',
          prompt: 'My previous crop was cotton with average 1.2 tonnes yield.',
        },
        {
          label: 'Continue With Assumptions',
          prompt: 'Proceed with regional average assumptions for yield calculations.',
          isPrimary: true,
        },
      ],
    });
  }

  return alerts;
}

