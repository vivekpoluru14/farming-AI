import express from 'express';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Initialize Gemini AI Client lazily / securely
  let genAIClient: GoogleGenAI | null = null;
  let audioAIClient: GoogleGenAI | null = null;

  function getGenAI(): GoogleGenAI | null {
    if (!genAIClient && process.env.GEMINI_API_KEY) {
      genAIClient = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
    return genAIClient;
  }

  // Dedicated v1beta client for audio transcription & TTS
  function getAudioAI(): GoogleGenAI | null {
    if (!audioAIClient && process.env.GEMINI_API_KEY) {
      audioAIClient = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        apiVersion: 'v1beta',
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
    return audioAIClient;
  }

  // Health endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: Date.now() });
  });

  // AI Farm Advisor endpoint with resilient model fallback & retries
  app.post('/api/farm-advisor', async (req, res) => {
    const { message, farmState, simulationResult, cropComparison, language = 'en' } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const cropName = simulationResult?.cropName || 'Selected Crop';
    const profit = simulationResult?.expectedProfit != null ? `₹${simulationResult.expectedProfit.toLocaleString('en-IN')}` : 'Projected Profit';
    const profitPerAcre = simulationResult?.expectedProfitPerAcre != null ? `₹${simulationResult.expectedProfitPerAcre.toLocaleString('en-IN')}` : '';
    const risk = simulationResult?.risk?.category || 'Moderate';
    const riskScore = simulationResult?.risk?.overallScore || 35;
    const primaryRisk = simulationResult?.risk?.primaryRiskFactor || 'Weather variability';
    const yieldTonnes = simulationResult?.predictedYieldTonnesPerAcre || 1.1;
    const totalYieldQ = simulationResult?.totalYieldQuintals || 22;
    const totalCost = simulationResult?.costBreakdown?.totalCost ? `₹${simulationResult.costBreakdown.totalCost.toLocaleString('en-IN')}` : '₹25,000';
    const advice = simulationResult?.agronomicAdvice?.actionableAdvice || 'Adopt drip fertigation and monitor soil moisture weekly.';

    // Helper: Build high-quality local agronomic digital twin response
    const buildLocalAgronomicReply = (): string => {
      if (language === 'te') {
        return `### 🌱 **ఫార్మ్‌ట్విన్ AI విశ్లేషణ:** **${cropName}**\n\nమీ **${farmState?.landArea || 2} ఎకరాల ${farmState?.soilType || 'నల్ల'} నేల** పరిస్థితుల ఆధారంగా సిమ్యులేషన్ వివరాలు:\n\n* 💰 **అంచనా నికర లాభం:** **${profit}** ${profitPerAcre ? `(ఎకరానికి ${profitPerAcre})` : ''}\n* 🌾 **అంచనా దిగుబడి:** **${yieldTonnes} టన్నులు/ఎకరం** (మొత్తం: ${totalYieldQ} క్వింటాళ్లు)\n* 🏷️ **మొత్తం సాగు ఖర్చు:** **${totalCost}**\n* ⚠️ **రిస్క్ స్థాయి:** **${risk} (${riskScore}% రిస్క్ స్కోర్)** - *${primaryRisk}*\n\n**💡 వ్యవసాయ సలహా & నివారణ చర్యలు:**\n* ${advice}\n* బిందు సేద్యం (డ్రిప్ ఇరిగేషన్) ఉపయోగించడం ద్వారా నీటి వినియోగాన్ని 35% తగ్గించవచ్చు.\n* తెగుళ్ల నివారణకు సమగ్ర సస్యరక్షణ (IPM) పద్ధతులు మరియు ఫెరమోన్ ట్రాప్‌లు అమర్చండి.`;
      } else if (language === 'hi') {
        return `### 🌱 **फार्मट्विन AI विश्लेषण:** **${cropName}**\n\nआपके **${farmState?.landArea || 2} एकड़ ${farmState?.soilType || 'काली'} मिट्टी** के खेत के लिए सिमुलेशन परिणाम:\n\n* 💰 **अनुमानित शुद्ध लाभ:** **${profit}** ${profitPerAcre ? `(प्रति एकड़ ${profitPerAcre})` : ''}\n* 🌾 **अनुमानित उपज:** **${yieldTonnes} टन/एकड़** (कुल: ${totalYieldQ} क्विंटल)\n* 🏷️ **कुल उत्पादन लागत:** **${totalCost}**\n* ⚠️ **जोखिम स्तर:** **${risk} (${riskScore}% जोखिम)** - *${primaryRisk}*\n\n**💡 किसान के लिए सिफारिशें:**\n* ${advice}\n* ड्रिप सिंचाई अपनाकर 35% पानी और 20% उर्वरक खर्च बचाएं।\n* कीट नियंत्रण हेतु समन्वित कीट प्रबंधन (IPM) व फेरोमोन ट्रैप लगाएं।`;
      } else if (language === 'ta') {
        return `### 🌱 **ஃபார்ம்ட்வின் AI பகுப்பாய்வு:** **${cropName}**\n\nஉங்கள் **${farmState?.landArea || 2} ஏக்கர் ${farmState?.soilType || 'கரிசல்'} மண்** பண்ணைக்கான கணிப்பு:\n\n* 💰 **எதிர்பார்க்கப்படும் நிகர லாபம்:** **${profit}**\n* 🌾 **எதிர்பார்க்கப்படும் மகசூல்:** **${yieldTonnes} டன்/ஏக்கர்** (மொத்தம்: ${totalYieldQ} குவிண்டால்)\n* 🏷️ **உற்பத்தி செலவு:** **${totalCost}**\n* ⚠️ **அபாய நிலை:** **${risk} (${riskScore}%)** - *${primaryRisk}*\n\n**💡 விவசாய பரிந்துரைகள்:**\n* ${advice}\n* சொட்டு நீர் பாசனம் மூலம் நீர் விரயத்தை 35% வரை குறைக்கலாம்.`;
      } else {
        return `### 🌱 **FarmTwin Decision Intelligence:** **${cropName}**\n\nBased on your **${farmState?.landArea || 2} Acres of ${farmState?.soilType || 'Black'} Soil** under current simulation conditions:\n\n* 💰 **Expected Net Profit:** **${profit}** ${profitPerAcre ? `(${profitPerAcre} / acre)` : ''}\n* 🌾 **Projected Harvest Yield:** **${yieldTonnes} Tonnes/Acre** (Total: ${totalYieldQ} Quintals)\n* 🏷️ **Estimated Production Cost:** **${totalCost}**\n* ⚠️ **Downside Risk Profile:** **${risk} (${riskScore}% risk score)** - *${primaryRisk}*\n\n**💡 Actionable Agronomic Tactics:**\n* **Water Conservation:** ${advice}\n* **Fertigation Efficiency:** Split nitrogen applications into 3 equal fertigation stages to prevent leaching losses.\n* **Pest Management:** Deploy integrated pest management (IPM) and pheromone traps to curb input costs by up to 20%.`;
      }
    };

    const ai = getGenAI();

    if (!ai) {
      return res.json({
        reply: buildLocalAgronomicReply(),
        groundedFacts: [
          `Simulated crop: ${cropName}`,
          `Projected profit: ${profit}`,
          `Risk level: ${risk}`,
        ],
      });
    }

    const langName = language === 'te' ? 'Telugu (తెలుగు)' : language === 'hi' ? 'Hindi (हिन्दी)' : language === 'ta' ? 'Tamil (தமிழ்)' : 'English';
    const langScript = language === 'te' ? 'Telugu script (తెలుగు లిపి)' : language === 'hi' ? 'Devanagari script (हिन्दी)' : language === 'ta' ? 'Tamil script (தமிழ் எழுத்துக்கள்)' : 'Latin/English script';

    // Format rich agronomic prompt for Gemini
    const systemInstruction = `You are FarmTwin AI, an expert agricultural decision scientist and agronomic digital twin advisor for farmers in India.
You provide precise, practical, compassionate, and farmer-friendly advice.

CRITICAL LANGUAGE MANDATE:
- The user has explicitly selected ${langName}.
- You MUST write your entire response exclusively in ${langName} using native ${langScript}.
- If ${language} is 'te', reply fully in natural, clear Telugu (తెలుగు).
- If ${language} is 'hi', reply fully in natural, clear Hindi (हिन्दी).
- If ${language} is 'ta', reply fully in natural, clear Tamil (தமிழ்).
- If ${language} is 'en', reply in English.
- Do NOT reply in English if Telugu, Hindi, or Tamil is selected.

CRITICAL ADVISORY RULES:
1. Ground your answer in the farmer's REAL simulation data provided below.
2. Structure your response with clean formatting and bullet points.
3. Always include: (a) Direct clear response to the farmer's question, (b) Agronomic reasoning based on simulation data, (c) Practical step-by-step mitigation or cost-saving action.
4. Keep the tone respectful, friendly, and practical. Use accessible units (Acres/ఎకరాలు/एकड़/ஏக்கர், Quintals/క్వింటాళ్లు/क्विंटल/குவிண்டால், ₹).`;

    const promptContext = `
Farmer & Digital Twin Simulation Context:
- Location: ${farmState?.location?.district || 'Warangal'}, ${farmState?.location?.state || 'Telangana'} (${farmState?.location?.agroZone || 'Central Zone'})
- Land Area: ${farmState?.landArea || 2} Acres | Season: ${farmState?.season || 'Kharif'}
- Soil Type: ${farmState?.soilType || 'Black Soil'}
- Selected Crop: ${cropName}
- Predicted Yield: ${yieldTonnes} tonnes/acre (Total: ${totalYieldQ} quintals)
- Total Cost: ${totalCost}
- Expected Profit: ${profit}
- Risk Level: ${risk} (Score: ${riskScore}/100)
- Primary Risk Factor: ${primaryRisk}
- Factor Attribution: ${simulationResult?.factorContributions?.map((f: any) => `${f.factorName}: ${f.percentage}%`).join(', ') || 'Rainfall 32%, Market 26%'}

Farmer Question: "${message}"

MANDATORY INSTRUCTION: You MUST generate your entire response in ${langName} (${langScript}). Ensure natural, fluent, and helpful phrasing for Indian farmers.`;

    // Attempt generation with fallback models & retry
    const candidateModels = ['gemini-3.7-flash', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];
    let lastError: any = null;

    for (const modelName of candidateModels) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          if (attempt > 0) {
            // Brief backoff before retry
            await new Promise((resolve) => setTimeout(resolve, 800));
          }

          const response = await ai.models.generateContent({
            model: modelName,
            contents: promptContext,
            config: {
              systemInstruction,
              temperature: 0.7,
            },
          });

          if (response.text) {
            return res.json({
              reply: response.text,
              groundedFacts: [
                `Simulated crop: ${cropName}`,
                `Projected profit: ${profit}`,
                `Risk level: ${risk}`,
              ],
            });
          }
        } catch (err: any) {
          lastError = err;
          console.warn(`[FarmTwin AI] Model ${modelName} attempt ${attempt + 1} failed:`, err?.message || err);
          // If not a transient/overload error (e.g. invalid config), break to next model
          const errStr = String(err?.message || err);
          if (!errStr.includes('503') && !errStr.includes('429') && !errStr.includes('UNAVAILABLE') && !errStr.includes('high demand')) {
            break;
          }
        }
      }
    }

    // If all Gemini remote models are temporarily overloaded/503, provide seamless local fallback
    console.warn('[FarmTwin AI] All remote model attempts exhausted. Providing intelligent digital-twin fallback. Last error:', lastError?.message || lastError);
    return res.json({
      reply: buildLocalAgronomicReply(),
      groundedFacts: [
        `Simulated crop: ${cropName}`,
        `Projected profit: ${profit}`,
        `Risk level: ${risk}`,
      ],
      isFallback: true,
    });
  });

  // Voice Speech-to-Text endpoint via Gemini 3.5 Transcribe
  app.post('/api/transcribe', async (req, res) => {
    const { audioBase64, mimeType = 'audio/webm', language = 'en' } = req.body || {};

    if (!audioBase64 || typeof audioBase64 !== 'string') {
      return res.status(400).json({ error: 'Audio data is required' });
    }

    const audioAi = getAudioAI();
    if (!audioAi) {
      return res.status(503).json({ error: 'Voice transcription service is not configured' });
    }

    const langName =
      language === 'te'
        ? 'Telugu'
        : language === 'hi'
        ? 'Hindi'
        : language === 'ta'
        ? 'Tamil'
        : 'English';

    const cleanMime = mimeType.split(';')[0].trim() || 'audio/webm';

    try {
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.5-transcribe',
        input: [
          {
            type: 'audio',
            data: audioBase64,
            mime_type: cleanMime,
          },
          {
            type: 'text',
            text: `Transcribe this farmer's spoken audio accurately in ${langName}. Preserve agricultural terms, crop names (e.g., cotton, groundnut, paddy/rice, millet, red gram, maize, chickpea), soil types, land area numbers, budgets, and rainfall values faithfully. Output only the transcription text with no extra commentary.`,
          },
        ],
        store: false,
      });

      const transcript = interaction.output_text?.trim() || '';
      return res.json({ text: transcript });
    } catch (err: any) {
      console.error('[FarmTwin AI] Transcription error:', err?.message || err);
      return res.status(502).json({
        error: 'Failed to transcribe audio. Please try speaking again or type your message.',
      });
    }
  });

  // Voice Text-to-Speech endpoint via Gemini 3.8 Flash Lite TTS (WAV output)
  app.post('/api/tts', async (req, res) => {
    const { text, language = 'en' } = req.body || {};

    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'Text is required for speech generation' });
    }

    const audioAi = getAudioAI();
    if (!audioAi) {
      return res.status(503).json({ error: 'Voice synthesis service is not configured' });
    }

    const localeMap: Record<string, string> = {
      en: 'en-IN',
      te: 'te-IN',
      hi: 'hi-IN',
      ta: 'ta-IN',
    };

    const clippedText = text.trim().slice(0, 800);

    try {
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: clippedText,
            annotations: [
              {
                type: 'speech_metadata',
                style: 'Warm, clear, calm agricultural advisor speaking to a farmer',
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: localeMap[language] || 'en-IN',
              voice: 'Kore',
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        return res.status(502).json({ error: 'No audio returned from speech engine' });
      }

      return res.json({
        audioBase64: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
      });
    } catch (err: any) {
      console.error('[FarmTwin AI] TTS error:', err?.message || err);
      return res.status(502).json({
        error: 'Speech synthesis failed. Falling back to device voice.',
      });
    }
  });

  // Vite middleware for development vs static build in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FarmTwin AI Server active on http://0.0.0.0:${PORT}`);
  });
}

startServer();
