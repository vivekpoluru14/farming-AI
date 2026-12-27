import { Language } from '../types/farm';

export interface Translations {
  appName: string;
  tagline: string;
  subTagline: string;
  newChat: string;
  searchChats: string;
  today: string;
  yesterday: string;
  previous7Days: string;
  older: string;
  farmTools: string;
  myFarm: string;
  farmSimulator: string;
  compareScenarios: string;
  weatherIntel: string;
  marketTrends: string;
  analytics: string;
  settings: string;
  loadDemoFarm: string;
  demoLoaded: string;

  // Welcome Screen
  welcomeGreeting: string;
  welcomeSubtitle: string;
  suggestedPromptsTitle: string;
  prompt1Title: string;
  prompt1Desc: string;
  prompt2Title: string;
  prompt2Desc: string;
  prompt3Title: string;
  prompt3Desc: string;
  prompt4Title: string;
  prompt4Desc: string;
  prompt5Title: string;
  prompt5Desc: string;
  prompt6Title: string;
  prompt6Desc: string;

  // Chat Input
  inputPlaceholder: string;
  uploadAttachment: string;
  voiceInput: string;
  listeningVoice: string;
  stopGeneration: string;
  send: string;
  quickToolFarm: string;
  quickToolSimulate: string;
  quickToolCompare: string;
  quickToolWhatIf: string;
  quickToolReverse: string;

  // Simulation Results & Cards
  predictedYield: string;
  totalProductionCost: string;
  expectedRevenue: string;
  expectedProfit: string;
  riskScore: string;
  modelConfidence: string;
  soilCompatibility: string;
  actionableRecommendation: string;
  keyPros: string;
  keyCons: string;
  viewDetails: string;
  runWhatIf: string;
  compareAll: string;
  applyScenario: string;
  factorImportanceTitle: string;
  rainfall: string;
  marketPrice: string;
  waterAvailability: string;
  temperature: string;
  fertilizer: string;

  // Tool status messages
  statusExtracting: string;
  statusSoilAnalysis: string;
  statusSimulating: string;
  statusComparing: string;
  statusRecommendation: string;

  // Common UI
  acres: string;
  tonnes: string;
  quintals: string;
  cost: string;
  revenue: string;
  profit: string;
  risk: string;
  close: string;
  save: string;
  cancel: string;
  exportPdf: string;
  clearHistory: string;
  deleteChat: string;
  renameChat: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'FarmTwin AI',
    tagline: 'Simulate the Future. Choose the Smarter Farm.',
    subTagline: 'Your conversational AI copilot for smarter farm decisions & What-If simulations.',
    newChat: 'New Chat',
    searchChats: 'Search conversations...',
    today: 'Today',
    yesterday: 'Yesterday',
    previous7Days: 'Previous 7 Days',
    older: 'Older',
    farmTools: 'Farm Intelligence Tools',
    myFarm: 'Farm Profile',
    farmSimulator: 'Decision Simulator',
    compareScenarios: 'Scenario Compare',
    weatherIntel: 'Weather Forecast',
    marketTrends: 'Mandi Market Prices',
    analytics: 'Farm Analytics',
    settings: 'Settings & Units',
    loadDemoFarm: 'Load Demo Farm (2 Acres, Black Soil)',
    demoLoaded: 'Loaded demo farm (2 Acres, Black Soil, Guntur)',

    welcomeGreeting: 'FarmTwin AI',
    welcomeSubtitle: 'Your conversational AI copilot for smarter farm decisions. Ask questions, compare crops, or test What-If climatic and market scenarios.',
    suggestedPromptsTitle: 'Suggested Scenarios & Actions',
    prompt1Title: 'Compare Crops with Budget',
    prompt1Desc: 'I have 2 acres of black soil, ₹30,000 budget and limited water. Compare cotton, groundnut and bajra.',
    prompt2Title: 'Simulate Drought Stress',
    prompt2Desc: 'What if seasonal rainfall decreases by 30% and temperature increases by 2°C?',
    prompt3Title: 'Find Low-Water Resilient Crop',
    prompt3Desc: 'Which crop requires the least water while guaranteeing minimum ₹25,000 net profit?',
    prompt4Title: 'Test Mandi Market Crash',
    prompt4Desc: 'Simulate a 25% drop in crop market prices and evaluate the downside risk.',
    prompt5Title: 'Optimize Fertilizer Expenses',
    prompt5Desc: 'How much profit changes if I reduce chemical fertilizer usage by 20%?',
    prompt6Title: 'Soil Compatibility Audit',
    prompt6Desc: 'Analyze crop suitability for pH 7.8 alkaline black cotton soil.',

    inputPlaceholder: 'Message FarmTwin AI or describe your farm decision...',
    uploadAttachment: 'Upload soil test report or farm data (CSV/PDF/Image)',
    voiceInput: 'Voice input (Speak in English, Telugu, Hindi, Tamil)',
    listeningVoice: 'Listening to your voice...',
    stopGeneration: 'Stop generation',
    send: 'Send message',
    quickToolFarm: '🌱 Farm Setup',
    quickToolSimulate: '🧪 Run Simulation',
    quickToolCompare: '📊 Compare Crops',
    quickToolWhatIf: '🌪️ What-If Shock',
    quickToolReverse: '🎯 Target Profit',

    predictedYield: 'Predicted Yield',
    totalProductionCost: 'Production Cost',
    expectedRevenue: 'Expected Revenue',
    expectedProfit: 'Expected Net Profit',
    riskScore: 'Downside Risk',
    modelConfidence: 'Model Confidence',
    soilCompatibility: 'Soil Compatibility',
    actionableRecommendation: 'Actionable Agronomic Recommendation',
    keyPros: 'Key Advantages',
    keyCons: 'Key Risks & Threats',
    viewDetails: 'View Full Simulation',
    runWhatIf: 'Test What-If Scenario',
    compareAll: 'Compare Alternative Crops',
    applyScenario: 'Apply to Farm Twin',
    factorImportanceTitle: 'What affects this farm outcome most?',
    rainfall: 'Rainfall & Monsoon',
    marketPrice: 'Market Selling Price',
    waterAvailability: 'Irrigation & Water',
    temperature: 'Thermal Stress',
    fertilizer: 'Fertilizer & Nutrition',

    statusExtracting: 'Extracting farm parameters from your request...',
    statusSoilAnalysis: 'Analyzing soil suitability & nutrient dynamics...',
    statusSimulating: 'Running agricultural decision simulation...',
    statusComparing: 'Benchmarking crop scenarios & risk indices...',
    statusRecommendation: 'Generating explainable agronomic recommendation...',

    acres: 'Acres',
    tonnes: 'Tonnes',
    quintals: 'Quintals',
    cost: 'Cost',
    revenue: 'Revenue',
    profit: 'Net Profit',
    risk: 'Risk',
    close: 'Close',
    save: 'Save Changes',
    cancel: 'Cancel',
    exportPdf: 'Export Farm Decision Dossier (PDF)',
    clearHistory: 'Clear Chat Messages',
    deleteChat: 'Delete Conversation',
    renameChat: 'Rename Conversation',
  },
  te: {
    appName: 'ఫార్మ్‌ట్విన్ AI',
    tagline: 'భవిష్యత్తును ముందే చూడండి. తెలివైన వ్యవసాయ నిర్ణయం తీసుకోండి.',
    subTagline: 'మీ పొలం కోసం స్మార్ట్ వ్యవసాయ నిర్ణయాలు మరియు వాట్-ఇఫ్ సిమ్యులేషన్ల AI సహాయకుడు.',
    newChat: '+ కొత్త సంభాషణ',
    searchChats: 'సంభాషణలను వెతకండి...',
    today: 'ఈ రోజు',
    yesterday: 'నిన్న',
    previous7Days: 'గత 7 రోజులు',
    older: 'పాతవి',
    farmTools: 'వ్యవసాయ సాధనాలు',
    myFarm: 'పొలం వివరాలు (Profile)',
    farmSimulator: 'నిర్ణయ సిమ్యులేటర్',
    compareScenarios: 'పంటల పోలిక',
    weatherIntel: 'వాతావరణ సూచన',
    marketTrends: 'మార్కెట్ ధరలు (Mandi)',
    analytics: 'వ్యవసాయ గణాంకాలు',
    settings: 'సెట్టింగులు & భాష',
    loadDemoFarm: 'డెమో పొలం లోడ్ చేయండి (2 ఎకరాలు, నల్లరేగడి నేల)',
    demoLoaded: 'డెమో పొలం వివరాలు లోడ్ చేయబడ్డాయి (గుంటూరు, 2 ఎకరాలు)',

    welcomeGreeting: 'ఫార్మ్‌ట్విన్ AI',
    welcomeSubtitle: 'మీ వ్యవసాయ నిర్ణయాల AI సహాయకుడు. మీ పొలం గురించి చెప్పండి, పంటలను పోల్చండి లేదా వర్షాభావ/మార్కెట్ పరిస్థితులను సిమ్యులేట్ చేయండి.',
    suggestedPromptsTitle: 'సూచించిన ప్రశ్నలు & సిమ్యులేషన్లు',
    prompt1Title: 'తక్కువ ఖర్చుతో పంటల పోలిక',
    prompt1Desc: 'నాకు 2 ఎకరాల నల్లరేగడి నేల, ₹30,000 బడ్జెట్ మరియు పరిమిత నీరు ఉన్నాయి. పత్తి, వేరుశనగ మరియు సజ్జలను పోల్చండి.',
    prompt2Title: 'వర్షాభావ పరిస్థితుల సిమ్యులేషన్',
    prompt2Desc: 'వర్షం 30% తగ్గి ఉష్ణోగ్రత 2°C పెరిగితే దిగుబడి మరియు లాభం ఎలా మారుతుంది?',
    prompt3Title: 'తక్కువ నీటితో లాభదాయక పంట',
    prompt3Desc: 'కనీసం ₹25,000 నికర లాభం ఇస్తూ అతి తక్కువ నీరు అవసరమయ్యే పంట ఏది?',
    prompt4Title: 'మార్కెట్ ధరల పతనం పరీక్షించండి',
    prompt4Desc: 'మార్కెట్ ధర 25% తగ్గితే నష్ట భయం ఎంత ఉంటుంది?',
    prompt5Title: 'ఎరువుల ఖర్చు ఆదా పద్ధతులు',
    prompt5Desc: 'రసాయన ఎరువులను 20% తగ్గిస్తే నికర లాభంలో వచ్చే మార్పు ఏమిటి?',
    prompt6Title: 'నేల అనుకూలత పరీక్ష',
    prompt6Desc: 'pH 7.8 ఉన్న నల్లరేగడి నేలకు ఏ పంటలు అత్యంత అనుకూలం?',

    inputPlaceholder: 'ఫార్మ్‌ట్విన్ AI కి సందేశం పంపండి లేదా మీ పొలం వివరాలు తెలపండి...',
    uploadAttachment: 'నేల పరీక్ష నివేదిక లేదా ఫోటో అప్‌లోడ్ చేయండి',
    voiceInput: 'వాయిస్ ద్వారా మాట్లాడండి (తెలుగు, ఇంగ్లీష్)',
    listeningVoice: 'మీ వాయిస్ వింటున్నాము...',
    stopGeneration: 'ఆపండి',
    send: 'పంపండి',
    quickToolFarm: '🌱 పొలం వివరాలు',
    quickToolSimulate: '🧪 సిమ్యులేట్ చేయండి',
    quickToolCompare: '📊 పంటల పోలిక',
    quickToolWhatIf: '🌪️ వర్షాభావ పరీక్ష',
    quickToolReverse: '🎯 లక్ష్య లాభం',

    predictedYield: 'అంచనా దిగుబడి',
    totalProductionCost: 'మొత్తం సాగు ఖర్చు',
    expectedRevenue: 'ఆశించే రాబడి',
    expectedProfit: 'నికర లాభం',
    riskScore: 'రిస్క్ శాతం',
    modelConfidence: 'AI ఖచ్చితత్వం',
    soilCompatibility: 'నేల అనుకూలత',
    actionableRecommendation: 'రైతుకు ముఖ్యమైన సలహా',
    keyPros: 'ప్రధాన లాభాలు',
    keyCons: 'ప్రధాన ముప్పులు',
    viewDetails: 'పూర్తి వివరాలు చూడండి',
    runWhatIf: 'వాట్-ఇఫ్ మార్పులు చేయండి',
    compareAll: 'ఇతర పంటలతో పోల్చండి',
    applyScenario: 'పొలానికి వర్తింపజేయండి',
    factorImportanceTitle: 'ఈ ఫలితాన్ని ఎక్కువగా ప్రభావితం చేసే అంశాలు ఏవి?',
    rainfall: 'వర్షపాతం & ఋతుపవనాలు',
    marketPrice: 'మార్కెట్ అమ్మకపు ధర',
    waterAvailability: 'నీటి లభ్యత & సాగునీరు',
    temperature: 'ఉష్ణోగ్రత తీవ్రత',
    fertilizer: 'ఎరువులు & పోషకాలు',

    statusExtracting: 'మీ ప్రశ్న నుండి పొలం వివరాలను సేకరిస్తున్నాము...',
    statusSoilAnalysis: 'నేల రకం మరియు పోషకాల అనుకూలతను లెక్కిస్తున్నాము...',
    statusSimulating: 'వ్యవసాయ నిర్ణయ సిమ్యులేషన్ రన్ చేస్తున్నాము...',
    statusComparing: 'వివిధ పంటల దిగుబడి, ఖర్చు మరియు రిస్క్ పోలుస్తున్నాము...',
    statusRecommendation: 'స్పష్టమైన వ్యవసాయ సిఫార్సును రూపొందిస్తున్నాము...',

    acres: 'ఎకరాలు',
    tonnes: 'టన్నులు',
    quintals: 'క్వింటాళ్లు',
    cost: 'ఖర్చు',
    revenue: 'రాబడి',
    profit: 'నికర లాభం',
    risk: 'రిస్క్',
    close: 'మూసివేయి',
    save: 'సేవ్ చేయండి',
    cancel: 'రద్దు',
    exportPdf: 'నిర్ణయ నివేదిక డౌన్‌లోడ్ (PDF)',
    clearHistory: 'మెసేజ్‌లు క్లియర్ చేయండి',
    deleteChat: 'సంభాషణ తొలగించండి',
    renameChat: 'పేరు మార్చండి',
  },
  hi: {
    appName: 'फार्मट्विन AI',
    tagline: 'भविष्य का सिमुलेशन करें। बेहतर कृषि निर्णय लें।',
    subTagline: 'स्मार्ट कृषि निर्णयों और व्हाट-इफ सिमुलेशन के लिए आपका संवादात्मक AI सहायक।',
    newChat: '+ नई बातचीत',
    searchChats: 'बातचीत खोजें...',
    today: 'आज',
    yesterday: 'कल',
    previous7Days: 'पिछले 7 दिन',
    older: 'पुराने',
    farmTools: 'कृषि उपकरण',
    myFarm: 'खेत प्रोफाइल',
    farmSimulator: 'निर्णय सिमुलेटर',
    compareScenarios: 'फसल तुलना',
    weatherIntel: 'मौसम पूर्वानुमान',
    marketTrends: 'मंडी भाव व रुझान',
    analytics: 'खेत विश्लेषण',
    settings: 'सेटिंग्स व भाषा',
    loadDemoFarm: 'डेमो खेत लोड करें (2 एकड़, काली मिट्टी)',
    demoLoaded: 'डेमो खेत लोड किया गया (गुंटूर, 2 एकड़, काली मिट्टी)',

    welcomeGreeting: 'फार्मट्विन AI',
    welcomeSubtitle: 'बेहतर कृषि निर्णयों के लिए आपका AI सहायक। अपने खेत का विवरण दें, फसलों की तुलना करें या मौसम व बाजार जोखिमों का सिमुलेशन करें।',
    suggestedPromptsTitle: 'सुझाए गए परिदृश्य और प्रश्न',
    prompt1Title: 'कम बजट में फसल तुलना',
    prompt1Desc: 'मेरे पास 2 एकड़ काली मिट्टी, ₹30,000 बजट और सीमित पानी है। कपास, मूंगफली और बाजरा की तुलना करें।',
    prompt2Title: 'सूखा व कम बारिश सिमुलेशन',
    prompt2Desc: 'यदि बारिश 30% कम हो और तापमान 2°C बढ़ जाए तो उत्पादन और लाभ पर क्या असर पड़ेगा?',
    prompt3Title: 'कम पानी में सबसे सुरक्षित फसल',
    prompt3Desc: 'कम से कम ₹25,000 शुद्ध लाभ देते हुए न्यूनतम पानी वाली सबसे मजबूत फसल कौन सी है?',
    prompt4Title: 'मंडी भाव में गिरावट का प्रभाव',
    prompt4Desc: 'फसल के भाव 25% गिर जाने पर जोखिम और नुकसान का विश्लेषण करें।',
    prompt5Title: 'खाद खर्च में बचत योजना',
    prompt5Desc: 'रासायनिक खाद का उपयोग 20% घटाने पर शुद्ध मुनाफे में क्या बदलाव आएगा?',
    prompt6Title: 'मिट्टी अनुकूलता जांच',
    prompt6Desc: 'pH 7.8 वाली काली मिट्टी के लिए कौन सी फसलें सबसे उपयुक्त हैं?',

    inputPlaceholder: 'फार्मट्विन AI को संदेश भेजें या अपने खेत के बारे में पूछें...',
    uploadAttachment: 'मिट्टी परीक्षण रिपोर्ट या खेत का फोटो अपलोड करें',
    voiceInput: 'बोलकर पूछें (हिंदी, अंग्रेजी)',
    listeningVoice: 'आपकी आवाज सुन रहे हैं...',
    stopGeneration: 'रोकें',
    send: 'भेजें',
    quickToolFarm: '🌱 खेत सेटअप',
    quickToolSimulate: '🧪 सिमुलेशन चलाएं',
    quickToolCompare: '📊 फसल तुलना',
    quickToolWhatIf: '🌪️ सूखा परीक्षण',
    quickToolReverse: '🎯 लक्ष्य लाभ',

    predictedYield: 'अनुमानित उपज',
    totalProductionCost: 'कुल उत्पादन लागत',
    expectedRevenue: 'अपेक्षित आय',
    expectedProfit: 'शुद्ध लाभ',
    riskScore: 'जोखिम प्रतिशत',
    modelConfidence: 'मॉडल सटीकता',
    soilCompatibility: 'मिट्टी अनुकूलता',
    actionableRecommendation: 'किसान के लिए उपयोगी सलाह',
    keyPros: 'मुख्य लाभ',
    keyCons: 'प्रमुख जोखिम व सावधानियां',
    viewDetails: 'पूरा सिमुलेशन देखें',
    runWhatIf: 'व्हाट-इफ परिदृश्य बदलें',
    compareAll: 'वैकल्पिक फसलों से तुलना करें',
    applyScenario: 'खेत पर लागू करें',
    factorImportanceTitle: 'इस परिणाम को सबसे ज्यादा प्रभावित करने वाले कारक कौन से हैं?',
    rainfall: 'वर्षा व मानसून',
    marketPrice: 'मंडी बाजार भाव',
    waterAvailability: 'सिंचाई व पानी',
    temperature: 'तापमान व गर्मी',
    fertilizer: 'उर्वरक व पोषण',

    statusExtracting: 'आपके संदेश से खेत के मानकों का विश्लेषण कर रहे हैं...',
    statusSoilAnalysis: 'मिट्टी की उर्वरता और फसल अनुकूलता की गणना कर रहे हैं...',
    statusSimulating: 'कृषि निर्णय सिमुलेशन चला रहे हैं...',
    statusComparing: 'फसलों की लागत, उपज और जोखिम की तुलना कर रहे हैं...',
    statusRecommendation: 'स्पष्ट और व्यावहारिक कृषि सिफारिश तैयार कर रहे हैं...',

    acres: 'एकड़',
    tonnes: 'टन',
    quintals: 'क्विंटल',
    cost: 'लागत',
    revenue: 'आय',
    profit: 'शुद्ध लाभ',
    risk: 'जोखिम',
    close: 'बंद करें',
    save: 'सेव करें',
    cancel: 'रद्द करें',
    exportPdf: 'कृषि निर्णय रिपोर्ट डाउनलोड (PDF)',
    clearHistory: 'बातचीत साफ करें',
    deleteChat: 'बातचीत हटाएं',
    renameChat: 'नाम बदलें',
  },
  ta: {
    appName: 'ஃபார்ம்ட்வின் AI',
    tagline: 'எதிர்காலத்தை கணிக்கவும். சிறந்த பண்ணை முடிவை எடுக்கவும்.',
    subTagline: 'சிறந்த பண்ணை முடிவுகளுக்கான உங்கள் உரையாடல் AI உதவியாளர்.',
    newChat: '+ புதிய உரையாடல்',
    searchChats: 'உரையாடல்களைத் தேடுங்கள்...',
    today: 'இன்று',
    yesterday: 'நேற்று',
    previous7Days: 'கடந்த 7 நாட்கள்',
    older: 'பழையவை',
    farmTools: 'பண்ணை கருவிகள்',
    myFarm: 'பண்ணை சுயவிவரம்',
    farmSimulator: 'முடிவு சிமுலேட்டர்',
    compareScenarios: 'பயிர் ஒப்பீடு',
    weatherIntel: 'வானிலை முன்னறிவிப்பு',
    marketTrends: 'சந்தை சந்தை விலைகள்',
    analytics: 'பண்ணை பகுப்பாய்வு',
    settings: 'அமைப்புகள் & மொழி',
    loadDemoFarm: 'மாதிரி பண்ணை ஏற்றவும் (2 ஏக்கர், கரிசல் மண்)',
    demoLoaded: 'மாதிரி பண்ணை ஏற்றப்பட்டது (குண்டூர், 2 ஏக்கர்)',

    welcomeGreeting: 'ஃபார்ம்ட்வின் AI',
    welcomeSubtitle: 'சிறந்த விவசாய முடிவுகளுக்கான உங்கள் AI வழிகாட்டி. உங்கள் பண்ணையைப் பற்றி விவரிக்கவும், பயிர்களை ஒப்பிடவும் அல்லது வறட்சி/சந்தை சூழ்நிலைகளை சோதிக்கவும்.',
    suggestedPromptsTitle: 'பரிந்துரைக்கப்பட்ட கேள்விகள்',
    prompt1Title: 'குறைந்த செலவில் பயிர் ஒப்பீடு',
    prompt1Desc: 'என்னிடம் 2 ஏக்கர் கரிசல் மண், ₹30,000 பட்ஜெட் மற்றும் குறைந்த நீர் உள்ளது. பருத்தி, நிலக்கடலை மற்றும் கம்பை ஒப்பிடுங்கள்.',
    prompt2Title: 'வறட்சி சூழ்நிலை உருவகப்படுத்துதல்',
    prompt2Desc: 'மழை 30% குறைந்து வெப்பநிலை 2°C அதிகரித்தால் மகசூல் மற்றும் லாபம் எப்படி மாறும்?',
    prompt3Title: 'குறைந்த நீர் தேவைப்படும் பயிர்',
    prompt3Desc: 'குறைந்தபட்சம் ₹25,000 நிகர லாபம் தரும் குறைந்த நீர் தேவைப்படும் பயிர் எது?',
    prompt4Title: 'சந்தை விலை சரிவு சோதனை',
    prompt4Desc: 'சந்தை விலை 25% குறைந்தால் அபாயம் மற்றும் வருவாய் இழப்பு என்ன?',
    prompt5Title: 'உரச் செலவு சேமிப்பு',
    prompt5Desc: 'இரசாயன உர பயன்பாட்டை 20% குறைத்தால் நிகர லாபத்தில் ஏற்படும் மாற்றம் என்ன?',
    prompt6Title: 'மண் பொருந்தக்கூடிய தன்மை',
    prompt6Desc: 'pH 7.8 உள்ள கரிசல் மண்ணுக்கு எந்த பயிர்கள் மிகவும் பொருத்தமானவை?',

    inputPlaceholder: 'ஃபார்ம்ட்வின் AI-க்கு செய்தி அனுப்பவும் அல்லது பண்ணை பற்றி கேட்கவும்...',
    uploadAttachment: 'மண் பரிசோதனை அறிக்கை அல்லது புகைப்படத்தை பதிவேற்றவும்',
    voiceInput: 'குரல் மூலம் பேசுங்கள் (தமிழ், ஆங்கிலம்)',
    listeningVoice: 'உங்கள் குரலைக் கேட்கிறது...',
    stopGeneration: 'நிறுத்து',
    send: 'அனுப்பு',
    quickToolFarm: '🌱 பண்ணை அமைப்பு',
    quickToolSimulate: '🧪 சிமுலேட் செய்க',
    quickToolCompare: '📊 பயிர் ஒப்பீடு',
    quickToolWhatIf: '🌪️ வறட்சி சோதனை',
    quickToolReverse: '🎯 இலக்கு லாபம்',

    predictedYield: 'எதிர்பார்க்கப்படும் மகசூல்',
    totalProductionCost: 'மொத்த உற்பத்தி செலவு',
    expectedRevenue: 'எதிர்பார்க்கப்படும் வருவாய்',
    expectedProfit: 'நிகர லாபம்',
    riskScore: 'அபாய சதவீதம்',
    modelConfidence: 'மாதிரி துல்லியம்',
    soilCompatibility: 'மண் பொருத்தம்',
    actionableRecommendation: 'விவசாயிக்கான முக்கிய ஆலோசனை',
    keyPros: 'முக்கிய நன்மைகள்',
    keyCons: 'முக்கிய அபாயங்கள்',
    viewDetails: 'முழு விவரங்களை காண்க',
    runWhatIf: 'சூழ்நிலையை மாற்றவும்',
    compareAll: 'மாற்று பயிர்களுடன் ஒப்பிடுக',
    applyScenario: 'பண்ணைக்குப் பயன்படுத்து',
    factorImportanceTitle: 'இந்த முடிவை அதிகம் பாதிக்கும் காரணிகள் யாவை?',
    rainfall: 'மழைப்பொழிவு & பருவமழை',
    marketPrice: 'சந்தை விற்பனை விலை',
    waterAvailability: 'பாசன நீர் வசதி',
    temperature: 'வெப்பநிலை தாக்கம்',
    fertilizer: 'உரங்கள் & ஊட்டச்சத்து',

    statusExtracting: 'உங்கள் செய்தியிலிருந்து பண்ணை அளவுருக்களை பகுப்பாய்வு செய்கிறது...',
    statusSoilAnalysis: 'மண் வளம் மற்றும் பயிர் பொருத்தத்தை கணக்கிடுகிறது...',
    statusSimulating: 'பண்ணை முடிவு சிமுலேஷன் இயங்குகிறது...',
    statusComparing: 'பயிர் செலவு, மகசூல் மற்றும் அபாயத்தை ஒப்பிடுகிறது...',
    statusRecommendation: 'தெளிவான விவசாய பரிந்துரையை உருவாக்குகிறது...',

    acres: 'ஏக்கர்',
    tonnes: 'டன்கள்',
    quintals: 'குவிண்டால்',
    cost: 'செலவு',
    revenue: 'வருவாய்',
    profit: 'நிகர லாபம்',
    risk: 'அபாயம்',
    close: 'மூடு',
    save: 'சேமிக்க',
    cancel: 'ரத்து',
    exportPdf: 'முடிவு அறிக்கை பதிவிறக்கம் (PDF)',
    clearHistory: 'வரலாற்றை அழிக்கவும்',
    deleteChat: 'உரையாடலை நீக்கு',
    renameChat: 'பெயர் மாற்றவும்',
  },
};
