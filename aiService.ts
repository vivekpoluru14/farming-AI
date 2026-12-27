import {
  ChatMessage,
  CropComparisonItem,
  DataAssumptionAlert,
  DecisionTraceData,
  FarmKnowledgeFactor,
  FarmProfile,
  Language,
  SimulationInputs,
  SimulationResult,
  SoilType,
  ToolExecutionRecord,
  WeatherConditions,
} from '../types/farm';
import { CROP_DATABASE } from '../data/cropDatabase';
import {
  buildFarmKnowledgeState,
  compareCropsForFarm,
  DEFAULT_SIMULATION_INPUTS,
  detectDataAssumptions,
  generateDecisionTrace,
  runFarmSimulation,
  solveReverseDecision,
} from '../engine/simulationEngine';
import {
  normalizeCropTerm,
  normalizeSoilTerm,
  validateAgriculturalInputs,
} from '../engine/terminologyService';
import { voiceService } from './voiceService';

export interface ParsedFarmIntent {
  intentType:
    | 'compare_crops'
    | 'simulate_single'
    | 'what_if_shock'
    | 'soil_query'
    | 'reverse_goal_seek'
    | 'general_advice';
  extractedCropIds: string[];
  extractedSoilType?: SoilType;
  extractedLandArea?: number;
  extractedBudget?: number;
  extractedWaterAvailability?: number;
  extractedRainfallDelta?: number;
  extractedTempDelta?: number;
  extractedMarketPriceDelta?: number;
  extractedFertilizerDelta?: number;
  extractedCostDelta?: number;
  extractedTargetProfit?: number;
  extractedYieldAssumption?: number;
}

/**
 * Natural language rule-based & regex parameter extractor with Terminology Normalization
 */
export function parseFarmerMessage(message: string): ParsedFarmIntent {
  const lower = message.toLowerCase();

  // 1. Extract Crops via Canonical Normalization
  const detectedCrops: string[] = [];
  const normalizedCrop = normalizeCropTerm(message);
  if (normalizedCrop) {
    detectedCrops.push(normalizedCrop.canonicalCropId);
  }

  // Check additional crop names if comparison is mentioned
  const cropCheckList = [
    { id: 'cotton', keywords: ['cotton', 'పత్తి', 'कपास', 'பருத்தி', 'kapas', 'patti'] },
    { id: 'groundnut', keywords: ['groundnut', 'peanut', 'వేరుశనగ', 'मूंगफली', 'நிலக்கடலை', 'verkadalai', 'palli'] },
    { id: 'rice', keywords: ['rice', 'paddy', 'వరి', 'धान', 'நெல்', 'dhan', 'chawal', 'vari'] },
    { id: 'pearl_millet', keywords: ['millet', 'bajra', 'సజ్జ', 'बाजरा', 'கம்பு', 'sajja', 'kambu'] },
    { id: 'red_gram', keywords: ['red gram', 'pigeon pea', 'tur', 'కంది', 'अरहर', 'துவரை', 'kandi', 'arhar'] },
    { id: 'maize', keywords: ['maize', 'corn', 'మొక్కజొన్న', 'मक्का', 'மக்காச்சோளம்', 'makka'] },
    { id: 'chickpea', keywords: ['chickpea', 'chana', 'శనగ', 'चना', 'கொண்டைக்கடலை', 'senagalu'] },
    { id: 'chilli', keywords: ['chilli', 'mirchi', 'మిర్చి', 'मिर्च', 'மிளகாய்'] },
    { id: 'sugarcane', keywords: ['sugarcane', 'cheruku', 'చెరకు', 'गन्ना', 'கரும்பு'] },
  ];

  for (const item of cropCheckList) {
    if (item.keywords.some((k) => lower.includes(k))) {
      if (!detectedCrops.includes(item.id)) {
        detectedCrops.push(item.id);
      }
    }
  }

  // 2. Extract Soil Type via Normalization
  let detectedSoil: SoilType | undefined;
  const normalizedSoil = normalizeSoilTerm(message);
  if (normalizedSoil) {
    detectedSoil = normalizedSoil.soilType;
  }

  // 3. Extract Area (e.g. 2 acres, 5 acre, 3.5 acres, 2 ఎకరాలు, 2 एकड़)
  let detectedArea: number | undefined;
  const areaMatch = message.match(/(\d+(?:\.\d+)?)\s*(?:acres?|acre|hectares?|ఎకరాలు|ఎకరం|ఏకరం|एकड़|ஏக்கர்)/i);
  if (areaMatch) {
    detectedArea = parseFloat(areaMatch[1]);
  }

  // 4. Extract Budget (e.g. ₹50,000, 50000 budget, 50k) — require currency or budget keyword
  let detectedBudget: number | undefined;
  const budgetMatch =
    message.match(/(?:budget|ఖర్చు|పెట్టుబడి|बजट|பட்ஜெட்|cost|funds|capital)\s*(?:of|is|:|limit|under|around)?\s*(?:₹|rs\.?|inr)?\s*([\d,]{4,9}|\d+(?:\.\d+)?k)/i) ||
    message.match(/(?:₹|rs\.?|inr)\s*([\d,]{4,9}|\d+(?:\.\d+)?k)/i);
  if (budgetMatch) {
    const raw = budgetMatch[1].replace(/,/g, '').toLowerCase();
    if (raw.endsWith('k')) {
      detectedBudget = parseFloat(raw.replace('k', '')) * 1000;
    } else {
      detectedBudget = parseInt(raw, 10);
    }
  }

  // 5. Extract Rainfall Shock / Delta (e.g. -30% rain, rainfall drops by 20%, 35% monsoon deficit)
  let detectedRainfallDelta: number | undefined;
  const rainMatch = message.match(/(?:rain|rainfall|monsoon|వర్షపాతం|बारिश|மழை)\s*(?:decrease|drops?|falls?|reduction|deficit|తగ్గితే|కరువు|कमी|குறைவு)?\s*(?:by|of)?\s*([-+]?\d{1,3})%/i);
  if (rainMatch) {
    detectedRainfallDelta = parseInt(rainMatch[1], 10);
    if (!rainMatch[0].includes('+') && !rainMatch[0].includes('-') && (lower.includes('drop') || lower.includes('decrease') || lower.includes('deficit') || lower.includes('తగ్గితే') || lower.includes('कमी') || lower.includes('குறைவு'))) {
      detectedRainfallDelta = -Math.abs(detectedRainfallDelta);
    }
  }

  // 6. Extract Market Price Shock / Delta
  let detectedMarketDelta: number | undefined;
  const marketMatch = message.match(/(?:price|rate|mandi|market|ధర|భావం|விலை)\s*(?:drop|falls?|crash|increase|తగ్గితే|పెరిగితే|गिरावट|ஏற்றம்)?\s*(?:by|of)?\s*([-+]?\d{1,3})%/i);
  if (marketMatch) {
    detectedMarketDelta = parseInt(marketMatch[1], 10);
    if (!marketMatch[0].includes('+') && !marketMatch[0].includes('-') && (lower.includes('drop') || lower.includes('crash') || lower.includes('fall') || lower.includes('తగ్గితే') || lower.includes('गिरावट'))) {
      detectedMarketDelta = -Math.abs(detectedMarketDelta);
    }
  }

  // 7. Extract Water Availability
  let detectedWater: number | undefined;
  const waterMatch = message.match(/(?:water|irrigation|నీరు|पानी|தண்ணீர்)\s*(?:availability|level|status|అందుబాటు)?\s*(?:is|at|of)?\s*(\d{1,3})%/i);
  if (waterMatch) {
    detectedWater = parseInt(waterMatch[1], 10);
  }

  // 8. Extract Target Profit
  let detectedTargetProfit: number | undefined;
  const profitMatch = message.match(/(?:profit|gain|రాబడి|లాభం|लाभ|லாபம்)\s*(?:of|at least|కనీసం|कम से कम|குறைந்தது)?\s*(?:₹|rs\.?)?\s*(\d{4,6})/i);
  if (profitMatch) {
    detectedTargetProfit = parseInt(profitMatch[1], 10);
  }

  // 9. Extract Expected Yield (for impossible input validation)
  let detectedYieldAssumption: number | undefined;
  const yieldMatch = message.match(/(?:yield|harvest|దిగుబడి|उपज|மகசூல்)\s*(?:of|is|:)?\s*(\d+(?:\.\d+)?)\s*(?:tonnes?|t|quintals?|q|టన్నులు|टन)/i);
  if (yieldMatch) {
    detectedYieldAssumption = parseFloat(yieldMatch[1]);
  }

  // Determine Primary Intent
  let intentType: ParsedFarmIntent['intentType'] = 'general_advice';
  if (detectedTargetProfit && (lower.includes('target') || lower.includes('at least') || lower.includes('need') || lower.includes('కనీసం') || lower.includes('कम से कम'))) {
    intentType = 'reverse_goal_seek';
  } else if (detectedCrops.length >= 2 || lower.includes('compare') || lower.includes('పోల్చండి') || lower.includes('तुलना') || lower.includes('ஒப்பிடு')) {
    intentType = 'compare_crops';
  } else if (detectedRainfallDelta !== undefined || detectedMarketDelta !== undefined || lower.includes('what if') || lower.includes('ఏమి జరుగుతుంది') || lower.includes('क्या होगा')) {
    intentType = 'what_if_shock';
  } else if (lower.includes('soil') || lower.includes('ph') || lower.includes('నేల') || lower.includes('मिट्टी') || lower.includes('மண்')) {
    intentType = 'soil_query';
  } else if (detectedCrops.length === 1 || lower.includes('simulate') || lower.includes('predict') || lower.includes('దిగుబడి') || lower.includes('उपज')) {
    intentType = 'simulate_single';
  }

  return {
    intentType,
    extractedCropIds: detectedCrops,
    extractedSoilType: detectedSoil,
    extractedLandArea: detectedArea,
    extractedBudget: detectedBudget,
    extractedWaterAvailability: detectedWater,
    extractedRainfallDelta: detectedRainfallDelta,
    extractedMarketPriceDelta: detectedMarketDelta,
    extractedTargetProfit: detectedTargetProfit,
    extractedYieldAssumption: detectedYieldAssumption,
  };
}

/**
 * Execute AI Farm Assistant Turn:
 * 1. Synchronously executes deterministic tools to build data-rich UI cards & charts
 * 2. Validates against impossible inputs (e.g. 500 tonnes on 2 acres)
 * 3. Invokes server-side Gemini 3.7 Flash (/api/chat) for conversational prose & reasoning
 */
export async function sendFarmChatMessage(
  message: string,
  currentFarm: FarmProfile,
  currentWeather: WeatherConditions,
  currentInputs: SimulationInputs,
  language: Language,
  conversationHistory: ChatMessage[],
  onToolProgress?: (tool: ToolExecutionRecord) => void
): Promise<{
  replyText: string;
  updatedFarm: FarmProfile;
  updatedInputs: SimulationInputs;
  simulationResult?: SimulationResult;
  cropComparison?: { items: CropComparisonItem[]; recommendedCropId: string; rationale: string };
  decisionTrace?: DecisionTraceData;
  dataAssumptions?: DataAssumptionAlert[];
  knowledgeState?: FarmKnowledgeFactor[];
  whatIfWidget?: { cropId: string; inputs: SimulationInputs };
  factorAnalysis?: { cropName: string; factors: any[] };
  suggestedActions?: { id: string; label: string; prompt: string }[];
  toolExecutions: ToolExecutionRecord[];
}> {
  const toolExecutions: ToolExecutionRecord[] = [];
  const parsed = parseFarmerMessage(message);

  // Step 1: Update Farm Profile if user specified area, soil, budget, water
  let activeFarm: FarmProfile = { ...currentFarm };
  if (parsed.extractedLandArea) activeFarm.landArea = parsed.extractedLandArea;
  if (parsed.extractedSoilType) activeFarm.soilType = parsed.extractedSoilType;
  if (parsed.extractedBudget) activeFarm.availableBudget = parsed.extractedBudget;
  if (parsed.extractedWaterAvailability) activeFarm.waterAvailabilityPercent = parsed.extractedWaterAvailability;

  // Step 2: Update Simulation Inputs
  let activeInputs: SimulationInputs = { ...currentInputs };
  if (parsed.extractedCropIds.length > 0) activeInputs.cropId = parsed.extractedCropIds[0];
  if (parsed.extractedRainfallDelta !== undefined) activeInputs.rainfallDeltaPercent = parsed.extractedRainfallDelta;
  if (parsed.extractedMarketPriceDelta !== undefined) activeInputs.marketPriceDeltaPercent = parsed.extractedMarketPriceDelta;
  if (parsed.extractedWaterAvailability !== undefined) activeInputs.waterAvailabilityPercent = parsed.extractedWaterAvailability;

  // Record tool progress
  const notifyTool = (toolName: string, statusMessage: string) => {
    const record: ToolExecutionRecord = {
      toolName,
      statusMessage,
      status: 'completed',
      timestamp: Date.now(),
    };
    toolExecutions.push(record);
    onToolProgress?.(record);
  };

  notifyTool('parseFarmerIntent', `Extracted intent: ${parsed.intentType} for ${activeFarm.landArea} acres ${activeFarm.soilType} soil`);

  // Step 2.5: Validate Agricultural Feasibility & Guard against impossible/hallucinated inputs
  const validation = validateAgriculturalInputs(activeFarm.landArea, activeFarm.availableBudget, parsed.extractedYieldAssumption);
  if (validation.isSuspicious && validation.warningMessage) {
    const refusalText = validation.warningMessage[language] || validation.warningMessage.en;
    const alertCopy: Record<Language, { title: string; footer: string }> = {
      en: {
        title: 'Data Validation Alert',
        footer: 'Please try again with verified values, or ask to use standard ICAR/KVK crop reference ranges.',
      },
      te: {
        title: 'ఇన్‌పుట్ పరిశీలన',
        footer: 'సరైన డేటాతో తిరిగి ప్రయత్నించండి లేదా ప్రామాణిక పరిశోధనా కేంద్రాల (ICAR/KVK) రిఫరెన్స్ విలువలను ఉపయోగించమంటారా?',
      },
      hi: {
        title: 'डेटा सत्यापन चेतावनी',
        footer: 'कृपया सही जानकारी के साथ फिर से प्रयास करें, या मानक ICAR/KVK संदर्भ मानों का उपयोग करें।',
      },
      ta: {
        title: 'தரவு சரிபார்ப்பு எச்சரிக்கை',
        footer: 'சரியான மதிப்புகளுடன் மீண்டும் முயற்சிக்கவும் அல்லது நிலையான ICAR/KVK குறிப்பு வரம்புகளைப் பயன்படுத்தவும்.',
      },
    };
    const copy = alertCopy[language] || alertCopy.en;
    return {
      replyText: `⚠️ **${copy.title}**\n\n${refusalText}\n\n${copy.footer}`,
      updatedFarm: activeFarm,
      updatedInputs: activeInputs,
      toolExecutions,
    };
  }

  let simulationResult: SimulationResult | undefined;
  let cropComparison: { items: CropComparisonItem[]; recommendedCropId: string; rationale: string } | undefined;
  let decisionTrace: DecisionTraceData | undefined;
  let dataAssumptions: DataAssumptionAlert[] | undefined;
  let knowledgeState: FarmKnowledgeFactor[] | undefined;
  let whatIfWidget: { cropId: string; inputs: SimulationInputs } | undefined;
  let factorAnalysis: { cropName: string; factors: any[] } | undefined;
  let suggestedActions: { id: string; label: string; prompt: string }[] = [];

  const lowerMsg = message.toLowerCase();
  const isWhyQuery = lowerMsg.includes('why') || lowerMsg.includes('reason') || lowerMsg.includes('ఎందుకు') || lowerMsg.includes('क्यों') || lowerMsg.includes('ஏன்');
  const isMissingInfoQuery = lowerMsg.includes('missing') || lowerMsg.includes('reliable') || lowerMsg.includes('uncertain') || lowerMsg.includes('సమాచారం') || lowerMsg.includes('जानकारी') || lowerMsg.includes('தகவல்');

  // Step 3: Run Deterministic Agronomic Calculations
  if (parsed.intentType === 'compare_crops' || parsed.extractedCropIds.length >= 2) {
    notifyTool('compareCropsForFarm', `Benchmarking ${parsed.extractedCropIds.length || 3} crops for ${activeFarm.soilType} soil`);
    const cropKeys = parsed.extractedCropIds.length >= 2 ? parsed.extractedCropIds : ['cotton', 'groundnut', 'pearl_millet'];
    cropComparison = compareCropsForFarm(activeFarm, currentWeather, activeInputs, cropKeys, language);
    activeInputs.cropId = cropComparison.recommendedCropId;
    simulationResult = runFarmSimulation(activeFarm, currentWeather, activeInputs, language);
    decisionTrace = generateDecisionTrace(activeFarm, currentWeather, activeInputs, simulationResult, cropComparison);
  } else if (parsed.intentType === 'reverse_goal_seek' && parsed.extractedTargetProfit) {
    notifyTool('solveReverseDecision', `Goal-seeking crops for Target Profit ₹${parsed.extractedTargetProfit.toLocaleString('en-IN')}`);
    const solved = solveReverseDecision(activeFarm, currentWeather, { targetProfit: parsed.extractedTargetProfit, maxBudget: activeFarm.availableBudget }, language);
    cropComparison = {
      items: solved.matchedCrops,
      recommendedCropId: solved.matchedCrops[0]?.cropId || 'cotton',
      rationale: solved.message,
    };
    activeInputs.cropId = solved.matchedCrops[0]?.cropId || 'cotton';
    simulationResult = runFarmSimulation(activeFarm, currentWeather, activeInputs, language);
    decisionTrace = generateDecisionTrace(activeFarm, currentWeather, activeInputs, simulationResult, cropComparison);
  } else {
    notifyTool('runFarmSimulation', `Simulating ${activeInputs.cropId.toUpperCase()} with rainfall ${activeInputs.rainfallDeltaPercent}%`);
    simulationResult = runFarmSimulation(activeFarm, currentWeather, activeInputs, language);
    decisionTrace = generateDecisionTrace(activeFarm, currentWeather, activeInputs, simulationResult);
  }

  // Always compute knowledge state and data assumptions
  const allKnowledgeState = buildFarmKnowledgeState(activeFarm, currentWeather, activeInputs);
  const detectedAssumptions = detectDataAssumptions(activeFarm, currentWeather, activeInputs, message);

  if (isMissingInfoQuery) {
    knowledgeState = allKnowledgeState;
    dataAssumptions = detectedAssumptions;
  } else if (detectedAssumptions.length > 0) {
    dataAssumptions = detectedAssumptions;
  }

  if (isWhyQuery && simulationResult) {
    decisionTrace = generateDecisionTrace(activeFarm, currentWeather, activeInputs, simulationResult, cropComparison);
  }

  // Step 4: Suggested Action Prompts based on result in chosen language
  if (simulationResult) {
    if (language === 'te') {
      suggestedActions = [
        {
          id: 'whatif-drought',
          label: '🌪️ -30% కరువు సిమ్యులేషన్',
          prompt: 'వర్షపాతం 30% తగ్గితే నా పంట దిగుబడి మరియు లాభం ఎంత తగ్గుతుంది?',
        },
        {
          id: 'whatif-market',
          label: '📉 మార్కెట్ ధర తగ్గుదల ప్రభావం',
          prompt: 'మార్కెట్ ధర 20% తగ్గితే ఈ పంట లాభసాటిగా ఉంటుందా?',
        },
        {
          id: 'compare-alternatives',
          label: '📊 ఇతర పంటలతో పోలిక',
          prompt: `నా ${activeFarm.soilType} నేలకు ${simulationResult.cropName}తో పాటు ఇతర ప్రత్యామ్నాయ పంటలను పోల్చండి.`,
        },
        {
          id: 'reduce-cost',
          label: '💰 సాగు ఖర్చు తగ్గింపు పద్ధతులు',
          prompt: 'దిగుబడి తగ్గకుండా ఎరువులు, పురుగుమందుల ఖర్చును 20% ఎలా తగ్గించవచ్చు?',
        },
      ];
    } else if (language === 'hi') {
      suggestedActions = [
        {
          id: 'whatif-drought',
          label: '🌪️ -30% सूखा सिमुलेशन',
          prompt: 'यदि वर्षा में 30% की कमी होती है तो मेरे मुनाफे और उपज पर क्या असर पड़ेगा?',
        },
        {
          id: 'whatif-market',
          label: '📉 मंडी भाव में 20% गिरावट',
          prompt: 'यदि मंडी भाव 20% गिर जाए तो क्या यह फसल लाभकारी रहेगी?',
        },
        {
          id: 'compare-alternatives',
          label: '📊 वैकल्पिक फसलों की तुलना',
          prompt: `मेरी ${activeFarm.soilType} मिट्टी के लिए ${simulationResult.cropName} के अलावा अन्य कम पानी वाली फसलों की तुलना करें।`,
        },
        {
          id: 'reduce-cost',
          label: '💰 लागत में कमी की योजना',
          prompt: 'उपज कम किए बिना खाद और कीटनाशक की लागत 20% कैसे घटाएं?',
        },
      ];
    } else if (language === 'ta') {
      suggestedActions = [
        {
          id: 'whatif-drought',
          label: '🌪️ -30% வறட்சி கணிப்பு',
          prompt: 'மழைப்பொழிவு 30% குறைந்தால் எனது மகசூல் மற்றும் லாபம் எவ்வளவு குறையும்?',
        },
        {
          id: 'whatif-market',
          label: '📉 சந்தை விலை சரிவு சோதனை',
          prompt: 'சந்தை விலை 20% குறைந்தாலும் இந்த பயிர் லாபகரமாக இருக்குமா?',
        },
        {
          id: 'compare-alternatives',
          label: '📊 மாற்று பயிர்கள் ஒப்பீடு',
          prompt: `எனது ${activeFarm.soilType} மண்ணிற்கு ${simulationResult.cropName} உடன் மற்ற மாற்று பயிர்களை ஒப்பிடவும்.`,
        },
        {
          id: 'reduce-cost',
          label: '💰 சாகுபடி செலவு குறைப்பு',
          prompt: 'மகசூல் குறையாமல் உரச் செலவை எவ்வாறு குறைப்பது?',
        },
      ];
    } else {
      suggestedActions = [
        {
          id: 'whatif-drought',
          label: '🌪️ Test -30% Drought Shock',
          prompt: 'What if rainfall decreases by 30% and temperature increases by 2°C?',
        },
        {
          id: 'whatif-market',
          label: '📉 Simulate Mandi Price Drop',
          prompt: 'Simulate a 20% drop in market price. Is this crop still profitable?',
        },
        {
          id: 'compare-alternatives',
          label: '📊 Compare Alternative Crops',
          prompt: `Compare ${simulationResult.cropName} with low-water alternative crops for my ${activeFarm.soilType} soil.`,
        },
        {
          id: 'reduce-cost',
          label: '💰 Cost Reduction Plan',
          prompt: 'How can I optimize fertilizer and pesticide expenses without sacrificing harvest yield?',
        },
      ];
    }
  }

  // Step 5: Call Server-Side Gemini API for Empathetic, Grounded Natural Language Synthesis
  let replyText = '';
  try {
    const response = await fetch('/api/farm-advisor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        farmState: activeFarm,
        simulationResult,
        cropComparison,
        language,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      replyText = data.reply;
    } else {
      throw new Error('API route returned status ' + response.status);
    }
  } catch (err) {
    console.warn('Falling back to local intelligent agronomic synthesis:', err);
    // Intelligent Regional Fallback
    const cropName = simulationResult?.cropName || 'Selected Crop';
    const profit = `₹${simulationResult?.expectedProfit?.toLocaleString('en-IN') || 0}`;
    const risk = simulationResult?.risk?.category || 'MEDIUM';

    if (language === 'te') {
      replyText = `### 🌱 ఫార్మ్‌ట్విన్ AI విశ్లేషణ: **${cropName}**\n\nమీ **${activeFarm.landArea} ఎకరాల ${activeFarm.soilType} నేల** మరియు అందుబాటులో ఉన్న పరిస్థితుల ఆధారంగా సిమ్యులేషన్ ఫలితాలు సిద్ధమయ్యాయి.\n\n* **అంచనా నికర లాభం:** **${profit}** (ఎకరానికి ₹${simulationResult?.expectedProfitPerAcre.toLocaleString('en-IN')})\n* **అంచనా దిగుబడి:** **${simulationResult?.predictedYieldTonnesPerAcre} టన్నులు/ఎకరం** (మొత్తం ${simulationResult?.totalYieldQuintals} క్వింటాళ్లు)\n* **మొత్తం సాగు ఖర్చు:** **₹${simulationResult?.costBreakdown.totalCost.toLocaleString('en-IN')}**\n* **రిస్క్ స్థాయి:** **${risk} (${simulationResult?.risk.overallScore}%)**\n\n**💡 ముఖ్యమైన సలహా:** ${simulationResult?.agronomicAdvice.actionableAdvice}`;
    } else if (language === 'hi') {
      replyText = `### 🌱 फार्मट्विन AI विश्लेषण: **${cropName}**\n\nआपके **${activeFarm.landArea} एकड़ ${activeFarm.soilType} मिट्टी** के खेत के लिए सिमुलेशन परिणाम तैयार हैं।\n\n* **अपेक्षित शुद्ध लाभ:** **${profit}** (प्रति एकड़ ₹${simulationResult?.expectedProfitPerAcre.toLocaleString('en-IN')})\n* **अनुमानित उपज:** **${simulationResult?.predictedYieldTonnesPerAcre} टन/एकड़** (कुल ${simulationResult?.totalYieldQuintals} क्विंटल)\n* **कुल उत्पादन लागत:** **₹${simulationResult?.costBreakdown.totalCost.toLocaleString('en-IN')}**\n* **जोखिम स्तर:** **${risk} (${simulationResult?.risk.overallScore}%)**\n\n**💡 किसान के लिए सलाह:** ${simulationResult?.agronomicAdvice.actionableAdvice}`;
    } else if (language === 'ta') {
      replyText = `### 🌱 ஃபார்ம்ட்வின் AI பகுப்பாய்வு: **${cropName}**\n\nஉங்கள் **${activeFarm.landArea} ஏக்கர் ${activeFarm.soilType} மண்** பண்ணைக்கான கணிப்பு முடிவுகள்:\n\n* **எதிர்பார்க்கப்படும் நிகர லாபம்:** **${profit}**\n* **எதிர்பார்க்கப்படும் மகசூல்:** **${simulationResult?.predictedYieldTonnesPerAcre} டன்/ஏக்கர்**\n* **மொத்த உற்பத்தி செலவு:** **₹${simulationResult?.costBreakdown.totalCost.toLocaleString('en-IN')}**\n* **அபாய நிலை:** **${risk}**\n\n**💡 விவசாய ஆலோசனை:** ${simulationResult?.agronomicAdvice.actionableAdvice}`;
    } else {
      replyText = `### 🌱 FarmTwin Decision Intelligence: **${cropName}**\n\nBased on your **${activeFarm.landArea} Acres of ${activeFarm.soilType.toUpperCase()} Soil** and configured parameters, here is the simulated outcome:\n\n* **Expected Net Profit:** **${profit}** (₹${simulationResult?.expectedProfitPerAcre.toLocaleString('en-IN')}/acre)\n* **Predicted Harvest Yield:** **${simulationResult?.predictedYieldTonnesPerAcre} Tonnes/Acre** (Total: ${simulationResult?.totalYieldQuintals} Quintals)\n* **Estimated Production Cost:** **₹${simulationResult?.costBreakdown.totalCost.toLocaleString('en-IN')}**\n* **Downside Risk Profile:** **${risk} (${simulationResult?.risk.overallScore}% score)**\n\n**💡 Agronomic Takeaway:** ${simulationResult?.agronomicAdvice.actionableAdvice}`;
    }
  }

  return {
    replyText,
    updatedFarm: activeFarm,
    updatedInputs: activeInputs,
    simulationResult,
    cropComparison,
    decisionTrace,
    dataAssumptions,
    knowledgeState,
    whatIfWidget,
    factorAnalysis,
    suggestedActions,
    toolExecutions,
  };
}
