export type Language = 'en' | 'te' | 'hi' | 'ta';

export type SoilType =
  | 'black'
  | 'red'
  | 'alluvial'
  | 'laterite'
  | 'sandy'
  | 'loamy'
  | 'clay'
  | 'silty'
  | 'saline'
  | 'peaty';

export type IrrigationType =
  | 'rainfed'
  | 'canal'
  | 'borewell_flood'
  | 'borewell_drip'
  | 'sprinkler'
  | 'tank';

export type Season = 'kharif' | 'rabi' | 'zaid';

export type FarmingObjective =
  | 'max_profit'
  | 'min_water'
  | 'min_cost'
  | 'max_yield'
  | 'low_risk'
  | 'balanced';

export interface SoilProperties {
  ph: number;
  nitrogenKgPerHa: number;
  phosphorusKgPerHa: number;
  potassiumKgPerHa: number;
  organicCarbonPercent: number;
  moisturePercent: number;
  waterHoldingCapacity: 'high' | 'medium' | 'low';
}

export interface FarmProfile {
  id: string;
  name: string;
  location: {
    state: string;
    district: string;
    village: string;
    agroZone: string;
  };
  landArea: number;
  areaUnit: 'acres' | 'hectares' | 'bigha' | 'guntha';
  soilType: SoilType;
  soilProperties: SoilProperties;
  irrigationType: IrrigationType;
  waterAvailabilityPercent: number; // 0 to 100
  availableBudget: number; // in INR
  season: Season;
  currentCrop?: string;
  previousCrop?: string;
  objective: FarmingObjective;
}

export interface CropInfo {
  id: string;
  name: {
    en: string;
    te: string;
    hi: string;
    ta: string;
  };
  category: 'cereal' | 'pulse' | 'oilseed' | 'commercial' | 'horticulture';
  icon: string;
  suitableSoils: SoilType[];
  idealPh: [number, number];
  waterRequirementMm: number;
  durationDays: [number, number];
  baseYieldTonnesPerAcre: number;
  yieldRange: [number, number];
  baseProductionCostPerAcre: number;
  baseMarketPricePerQuintal: number;
  mspPerQuintal: number;
  climateSensitivity: 'low' | 'medium' | 'high';
  waterSensitivity: 'low' | 'medium' | 'high';
  droughtTolerance: 'low' | 'medium' | 'high';
  faoKy: number; // FAO-56 Yield response factor
  costBreakdownPercentages: {
    seeds: number;
    fertilizer: number;
    labour: number;
    irrigation: number;
    pesticides: number;
    machinery: number;
    other: number;
  };
  keyRisks: {
    en: string[];
    te: string[];
    hi: string[];
    ta: string[];
  };
  mitigationTips: {
    en: string[];
    te: string[];
    hi: string[];
    ta: string[];
  };
}

export interface WeatherConditions {
  temperatureC: number;
  rainfallMmSeason: number;
  humidityPercent: number;
  forecast: 'normal' | 'deficit_monsoon' | 'excess_rain' | 'heatwave' | 'cyclone';
  historicalAverageRainfallMm: number;
}

export interface MarketConditions {
  cropId: string;
  spotPricePerQuintal: number;
  mspPerQuintal: number;
  trend: 'rising' | 'stable' | 'falling';
  volatility: 'low' | 'medium' | 'high';
  historicalHigh: number;
  historicalLow: number;
}

export interface SimulationInputs {
  cropId: string;
  rainfallDeltaPercent: number; // -50% to +50%
  tempDeltaC: number; // -5°C to +5°C
  waterAvailabilityPercent: number; // 0 to 100%
  fertilizerDeltaPercent: number; // -50% to +50%
  pesticideDeltaPercent: number; // -50% to +50%
  marketPriceDeltaPercent: number; // -50% to +50%
  costDeltaPercent: number; // -30% to +50%
}

export interface FactorContribution {
  factorKey: 'rainfall' | 'water' | 'soil' | 'fertilizer' | 'temperature' | 'market_price' | 'pesticide';
  factorName: string;
  percentage: number;
  impactDirection: 'positive' | 'negative' | 'neutral';
  explanation: string;
}

export interface RiskBreakdown {
  overallScore: number; // 0 to 100
  category: 'LOW' | 'MEDIUM' | 'HIGH';
  climateRisk: 'LOW' | 'MEDIUM' | 'HIGH';
  waterRisk: 'LOW' | 'MEDIUM' | 'HIGH';
  marketRisk: 'LOW' | 'MEDIUM' | 'HIGH';
  costRisk: 'LOW' | 'MEDIUM' | 'HIGH';
  primaryRiskFactor: string;
  stabilityScore: number; // 0 to 100
}

export interface SimulationResult {
  cropId: string;
  cropName: string;
  cropIcon: string;
  farmAreaAcres: number;
  predictedYieldTonnesPerAcre: number;
  totalYieldTonnes: number;
  totalYieldQuintals: number;
  yieldConfidenceRange: [number, number]; // [min, max]
  modelConfidencePercent: number;
  
  costBreakdown: {
    seeds: number;
    fertilizer: number;
    labour: number;
    irrigation: number;
    pesticides: number;
    machinery: number;
    other: number;
    totalCostPerAcre: number;
    totalCost: number;
  };

  marketPricePerQuintal: number;
  expectedRevenue: number;
  expectedProfit: number;
  expectedProfitPerAcre: number;
  profitMarginPercent: number;

  waterUsedMm: number;
  waterStressPercent: number;

  risk: RiskBreakdown;
  factorContributions: FactorContribution[];
  suitabilityScore: number; // 0 to 100%

  agronomicAdvice: {
    whyRecommended: string;
    keyPros: string[];
    keyCons: string[];
    actionableAdvice: string;
    criticalWarning?: string;
  };
}

export interface CropComparisonItem {
  cropId: string;
  cropName: string;
  cropIcon: string;
  suitabilityScore: number;
  yieldTonnesPerAcre: number;
  totalCost: number;
  expectedRevenue: number;
  expectedProfit: number;
  riskCategory: 'LOW' | 'MEDIUM' | 'HIGH';
  riskScore: number;
  waterRequirementMm: number;
  profitPerWaterUnit: number;
  isRecommended: boolean;
  robustScore: number;
}

export interface ScenarioSnapshot {
  id: string;
  title: string;
  cropId: string;
  inputs: SimulationInputs;
  result: SimulationResult;
  timestamp: number;
  isBaseline?: boolean;
}

export type KnowledgeFactorStatus = 'KNOWN' | 'ESTIMATED' | 'UNKNOWN' | 'UNCERTAIN';

export interface FarmKnowledgeFactor {
  id: string;
  key: string;
  label: string;
  value: string;
  status: KnowledgeFactorStatus;
  source: string;
  confidencePercent?: number;
  lastUpdated: string;
  notes?: string;
}

export interface DecisionTraceCriteria {
  name: string;
  rating: '+++' | '++' | '+' | '-' | '--';
  score: number; // 0 to 100
  explanation: string;
}

export interface DecisionTraceChangeTrigger {
  id: string;
  condition: string;
  impactDescription: string;
  alternativeCropId: string;
  alternativeCropName: string;
  actionPrompt: string;
}

export interface DecisionTraceData {
  recommendedCrop: string;
  recommendedCropId: string;
  whyCriteria: DecisionTraceCriteria[];
  limitations: string[];
  assumptions: string[];
  whatWouldChangeDecision: DecisionTraceChangeTrigger[];
}

export interface DataAssumptionAlert {
  id: string;
  parameter: string;
  assumedValue: string;
  source: string;
  status: KnowledgeFactorStatus;
  actionOptions: {
    label: string;
    prompt: string;
    isPrimary?: boolean;
  }[];
}

export interface ToolExecutionRecord {
  toolName: string;
  toolArgs?: Record<string, any>;
  status: 'running' | 'completed' | 'failed';
  statusMessage: string;
  timestamp: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  language?: Language;
  
  // Attached files / Voice
  attachment?: {
    name: string;
    type: string;
    size?: string;
    previewUrl?: string;
  };
  isVoiceInput?: boolean;

  // Tool executions & interactive embedded payloads
  toolExecutions?: ToolExecutionRecord[];
  
  // Decision Intelligence Embeds
  simulationResult?: SimulationResult;
  cropComparison?: {
    items: CropComparisonItem[];
    recommendedCropId: string;
    rationale: string;
  };
  decisionTrace?: DecisionTraceData;
  dataAssumptions?: DataAssumptionAlert[];
  knowledgeState?: FarmKnowledgeFactor[];
  whatIfWidget?: {
    cropId: string;
    inputs: SimulationInputs;
  };
  factorAnalysis?: {
    cropName: string;
    factors: FactorContribution[];
  };
  
  // Quick response buttons
  suggestedActions?: {
    id: string;
    label: string;
    prompt: string;
    icon?: string;
  }[];
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
  farmProfile: FarmProfile;
  activeCropId: string;
  savedScenarios: ScenarioSnapshot[];
}
