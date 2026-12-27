import { CropInfo, FarmProfile, Language, SoilType } from '../types/farm';
import { CROP_DATABASE } from '../data/cropDatabase';

export interface TerminologyMapping {
  canonicalCropId: string;
  matchedTerm: string;
  confidence: number;
}

export interface ParameterConfirmation {
  requiresConfirmation: boolean;
  parameterName: string;
  formattedValue: string;
  originalSpoken: string;
  confirmationQuestion: {
    en: string;
    te: string;
    hi: string;
    ta: string;
  };
  confirmedPayload: {
    type: 'landArea' | 'soilType' | 'budget' | 'crop' | 'rainfall' | 'water';
    value: any;
  };
}

export interface InputValidationResult {
  isValid: boolean;
  isSuspicious: boolean;
  warningMessage?: {
    en: string;
    te: string;
    hi: string;
    ta: string;
  };
}

// Multilingual Crop Aliases
const CROP_ALIASES: Record<string, string[]> = {
  groundnut: [
    'groundnut', 'ground nut', 'peanut', 'peanuts', 'verkadalai', 'ver kadalai',
    'palli', 'palleelu', 'పల్లీ', 'వేరుశనగ', 'వేరు శనగ', 'కాయలు',
    'moongfali', 'mungfali', 'मूंगफली', 'நிலக்கடலை', 'வேர்க்கடலை'
  ],
  cotton: [
    'cotton', 'patti', 'patthi', 'పత్తి', 'దూది', 'kapas', 'kapaas',
    'कपास', 'paruthi', 'பருத்தி'
  ],
  rice: [
    'rice', 'paddy', 'vari', 'వరి', 'వరి ధాన్యం', 'dhan', 'dhaan', 'chawal',
    'धान', 'चावल', 'nel', 'arisi', 'நெல்', 'அரிசி'
  ],
  pearl_millet: [
    'pearl millet', 'millet', 'bajra', 'sajja', 'sajjalu', 'సజ్జ', 'సజ్జలు',
    'बाजरा', 'kambu', 'கம்பு', 'millets'
  ],
  red_gram: [
    'red gram', 'pigeon pea', 'tur', 'arhar', 'toor dal', 'kandi', 'kandulu',
    'కంది', 'కందులు', 'अरहर', 'तुअर', 'துவரை', 'thuvarai'
  ],
  maize: [
    'maize', 'corn', 'makka', 'makkajonna', 'మొక్కజొన్న', 'మక్కజొన్న',
    'bhutta', 'मक्का', 'makka cholam', 'மக்காச்சோளம்'
  ],
  chickpea: [
    'chickpea', 'bengal gram', 'chana', 'chane', 'senagalu', 'శనగలు',
    'चना', 'konda kadalai', 'kondakadalai', 'சுண்டல்', 'சென்னா'
  ],
  chilli: [
    'chilli', 'chili', 'mirchi', 'mirpa', 'మిర్చి', 'మిరప',
    'mirch', 'लाल मिर्च', 'milagai', 'மிளகாய்'
  ],
  sugarcane: [
    'sugarcane', 'sugar cane', 'cheruku', 'చెరకు', 'ganna', 'ईख',
    'கரும்பு', 'karumbu'
  ]
};

// Multilingual Soil Aliases
const SOIL_ALIASES: Record<SoilType, string[]> = {
  red: ['red', 'red soil', 'erra matti', 'ఎర్ర నేల', 'ఎర్ర మట్టి', 'లాల్ మిట్టీ', 'लाल मिट्टी', 'செம்மண்', 'semman'],
  black: ['black', 'black soil', 'black cotton', 'nalla regadi', 'నల్ల రేగడి', 'నల్ల మట్టి', 'काली मिट्टी', 'kali mitti', 'கரிசல் மண்', 'karisal'],
  alluvial: ['alluvial', 'ganga', 'vandal', 'ఒండ్రు నేల', 'ఒండ్రు మట్టి', 'जलोढ़ मिट्टी', 'jalodh', 'வண்டல் மண்'],
  sandy: ['sandy', 'sand', 'isuka', 'ఇసుక నేల', 'బలప', 'बलुई मिट्टी', 'மணல்', 'manal'],
  loamy: ['loamy', 'loam', 'mettani', 'బంక నేల', 'దుబ్బ', 'দোమట్', 'দোమట్ మిట్టీ', 'வண்டல்'],
  laterite: ['laterite', 'chitti', 'గులక రాతి', 'లేటరైట్', 'लेटराइट मिट्टी', 'லேட்டரைட்'],
  clay: ['clay', 'jodu', 'బంక మట్టి', 'చౌడు', 'चिकनी मिट्टी', 'களிமண்'],
  silty: ['silty', 'silt', 'సిల్ట్', 'गाद'],
  saline: ['saline', 'salt', 'choudu', 'చవుడు నేల', 'చౌడు', 'लवणीय मिट्टी', 'உவர் மண்'],
  peaty: ['peaty', 'peat', 'పీట్']
};

/**
 * Normalizes farmer speech/text into canonical crop IDs
 */
export function normalizeCropTerm(input: string): TerminologyMapping | null {
  const text = input.toLowerCase().trim();

  for (const [cropId, aliases] of Object.entries(CROP_ALIASES)) {
    for (const alias of aliases) {
      if (text.includes(alias.toLowerCase())) {
        return {
          canonicalCropId: cropId,
          matchedTerm: alias,
          confidence: 0.95,
        };
      }
    }
  }

  return null;
}

/**
 * Normalizes farmer speech/text into canonical soil types
 */
export function normalizeSoilTerm(input: string): { soilType: SoilType; matchedTerm: string } | null {
  const text = input.toLowerCase().trim();

  for (const [soilType, aliases] of Object.entries(SOIL_ALIASES)) {
    for (const alias of aliases) {
      if (text.includes(alias.toLowerCase())) {
        return {
          soilType: soilType as SoilType,
          matchedTerm: alias,
        };
      }
    }
  }

  return null;
}

/**
 * Detects voice confirmations for sensitive parameters like Area, Budget, Rainfall
 */
export function detectVoiceConfirmation(spokenText: string, lang: Language): ParameterConfirmation | null {
  const text = spokenText.toLowerCase();

  // 1. Area Extraction & Verification (e.g. "20 acres", "రెండు ఎకరాలు", "दो एकड़")
  const areaMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:acres?|acre|hectares?|ఎకరాలు|ఎకరం|ఏకరం|एकड़|ஏக்கர்)/i);
  if (areaMatch) {
    const acres = parseFloat(areaMatch[1]);
    if (acres > 0) {
      return {
        requiresConfirmation: true,
        parameterName: 'Farm Land Area',
        formattedValue: `${acres} Acres`,
        originalSpoken: spokenText,
        confirmationQuestion: {
          en: `I understood your farm area as ${acres} acres. Is this correct?`,
          te: `మీ పొలం వైశాల్యం ${acres} ఎకరాలుగా నమోదు చేశాను. ఇది సరైనదేనా?`,
          hi: `मैंने आपके खेत का क्षेत्रफल ${acres} एकड़ समझा है। क्या यह सही है?`,
          ta: `உங்கள் பண்ணை பரப்பளவு ${acres} ஏக்கர் என புரிந்துகொண்டேன். இது சரியானதா?`,
        },
        confirmedPayload: {
          type: 'landArea',
          value: acres,
        },
      };
    }
  }

  // 2. Budget Extraction & Verification (e.g. "₹30,000", "30000 budget") — require currency or budget keyword
  const budgetMatch =
    text.match(/(?:budget|ఖర్చు|పెట్టుబడి|बजट|பட்ஜெட்|cost|funds|capital)\s*(?:of|is|:)?\s*(?:₹|rs\.?|inr|రూపాయలు|రూ\.|रुपये|ரூ\.?)?\s*([\d,]{4,9})/i) ||
    text.match(/(?:₹|rs\.?|inr|రూపాయలు|రూ\.|रुपये|ரூ\.?)\s*([\d,]{4,9})/i);
  if (budgetMatch) {
    const budget = parseInt(budgetMatch[1].replace(/,/g, ''), 10);
    if (budget >= 1000) {
      return {
        requiresConfirmation: true,
        parameterName: 'Working Budget',
        formattedValue: `₹${budget.toLocaleString('en-IN')}`,
        originalSpoken: spokenText,
        confirmationQuestion: {
          en: `I understood your working budget as ₹${budget.toLocaleString('en-IN')}. Is this correct?`,
          te: `మీ పెట్టుబడి బడ్జెట్ ₹${budget.toLocaleString('en-IN')} గా అర్థమైంది. ఇది సరిగ్గానే ఉందా?`,
          hi: `मैंने आपका बजट ₹${budget.toLocaleString('en-IN')} समझा है। क्या यह सही है?`,
          ta: `உங்கள் பட்ஜெட் ₹${budget.toLocaleString('en-IN')} என புரிந்துகொண்டேன். இது சரியானதா?`,
        },
        confirmedPayload: {
          type: 'budget',
          value: budget,
        },
      };
    }
  }

  // 3. Soil Type Extraction
  const soilResult = normalizeSoilTerm(spokenText);
  if (soilResult) {
    return {
      requiresConfirmation: true,
      parameterName: 'Soil Classification',
      formattedValue: `${soilResult.soilType.toUpperCase()} Soil`,
      originalSpoken: spokenText,
      confirmationQuestion: {
        en: `I identified your soil type as ${soilResult.soilType.toUpperCase()} Soil ('${soilResult.matchedTerm}'). Is this correct?`,
        te: `మీ నేల రకం '${soilResult.matchedTerm}' (${soilResult.soilType.toUpperCase()}) గా గుర్తించాను. ఇది సరైనదేనా?`,
        hi: `मैंने आपकी मिट्टी का प्रकार ${soilResult.soilType.toUpperCase()} ('${soilResult.matchedTerm}') समझा है। क्या यह सही है?`,
        ta: `உங்கள் மண் வகை ${soilResult.soilType.toUpperCase()} ('${soilResult.matchedTerm}') என கண்டறிந்தேன். இது சரியானதா?`,
      },
      confirmedPayload: {
        type: 'soilType',
        value: soilResult.soilType,
      },
    };
  }

  return null;
}

/**
 * Validates agricultural inputs to prevent nonsensical simulation outputs
 */
export function validateAgriculturalInputs(
  areaAcres: number,
  budget: number,
  expectedYield?: number
): InputValidationResult {
  // Yield validation
  if (expectedYield !== undefined) {
    const yieldPerAcre = expectedYield / Math.max(0.1, areaAcres);
    if (yieldPerAcre > 30) {
      return {
        isValid: false,
        isSuspicious: true,
        warningMessage: {
          en: `An expected yield of ${expectedYield} tonnes for ${areaAcres} acres (${yieldPerAcre.toFixed(1)} t/acre) is biologically unrealistic for standard field crops. Standard crop yield is 0.8–4.5 tonnes/acre.`,
          te: `${areaAcres} ఎకరాలకు ${expectedYield} టన్నుల దిగుబడి సాధారణ పంటలకు అసాధ్యం. సాధారణంగా ఎకరానికి 0.8 నుండి 4.5 టన్నులు మాత్రమే సాధ్యం.`,
          hi: `${areaAcres} एकड़ में ${expectedYield} टन उपज कृषि विज्ञान के अनुसार अत्यधिक है। सामान्य उपज 0.8 से 4.5 टन प्रति एकड़ होती है।`,
          ta: `${areaAcres} ஏக்கருக்கு ${expectedYield} டன் மகசூல் நடைமுறைக்கு சாத்தியமற்றது. பொதுவான மகசூல் 0.8-4.5 டன்/ஏக்கர் ஆகும்.`,
        },
      };
    }
  }

  // Area validation
  if (areaAcres > 5000) {
    return {
      isValid: false,
      isSuspicious: true,
      warningMessage: {
        en: `Farm area of ${areaAcres} acres exceeds standard smallholder decision support scope. Please verify area.`,
        te: `${areaAcres} ఎకరాలు చాలా పెద్ద వైశాల్యం. దయచేసి సంఖ్యను పునఃపరిశీలించండి.`,
        hi: `${areaAcres} एकड़ का क्षेत्रफल अत्यधिक है। कृपया पुनः जांचें।`,
        ta: `${areaAcres} ஏக்கர் மிக அதிகமானது. தயவுசெய்து சரிபார்க்கவும்.`,
      },
    };
  }

  return { isValid: true, isSuspicious: false };
}
