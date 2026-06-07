// FORCE SDK to use the .env GEMINI_API_KEY instead of the system GOOGLE_API_KEY
if (process.env.GOOGLE_API_KEY) {
  delete process.env.GOOGLE_API_KEY;
}
const { GoogleGenAI } = require('@google/genai');

async function generateWithRetry(ai, payload) {
  const modelsToTry = ['gemini-2.5-flash', 'gemini-1.5-flash', 'gemini-flash-latest'];
  
  for (let i = 0; i < modelsToTry.length; i++) {
    const currentModel = modelsToTry[i];
    try {
      return await ai.models.generateContent({ ...payload, model: currentModel });
    } catch (error) {
      console.log(`Gemini Attempt ${i + 1} Failed with model ${currentModel}. Status: ${error.status}`);
      
      if (i === modelsToTry.length - 1) {
        throw new Error("Gemini overloaded after trying all fallback models");
      }
      
      // Wait a moment before retrying the next model
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
}

const analyzeSeedPacket = async (base64Image) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const mimeMatch = base64Image.match(/^data:(image\/\w+);base64,/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, "");

    const prompt = `
      Analyze this seed packet image. 
      Identify the crop type if possible. 
      Return a JSON object strictly matching this schema. NEVER output 'Unknown' for quality or probability.
     {
  "cropName": "",
  "confidence": 0,
  "reason": "",
  "seedQuality": "",
  "germinationProbability": "",

  "growthStages": [
    {
      "stage": "",
      "durationDays": 0
    }
  ],

  "waterRequirement": "",
  "expectedYield": "",
  "diseases": [],
  "harvestDays": 0,
  "suitableRegions": [],

  "idealTemperatureRange": {
    "min": 0,
    "max": 0
  },

  "idealRainfallRange": {
    "min": 0,
    "max": 0
  },

  "englishAdvice": "",
  "hindiAdvice": "",
  "alternatives": []
}
    `;
    const response = await generateWithRetry(ai, {
      contents: [
        { text: prompt },
        {
          inlineData: {
            data: base64Data,
            mimeType: mimeType
          }
        }
      ],
      config: {
        responseMimeType: 'application/json'
      }
    });

    let jsonText = response.text;
    jsonText = jsonText.replace(/```json/gi, '').replace(/```/g, '').trim();
    const data = JSON.parse(jsonText);

    // Intelligent fallback estimates if Gemini disobeys instructions
    const c = data.confidence || 75;

    if (!data.seedQuality || typeof data.seedQuality !== 'string' || data.seedQuality.toLowerCase().includes('unknown') || data.seedQuality.toLowerCase().includes('n/a')) {
      if (c > 85) data.seedQuality = 'High';
      else if (c > 60) data.seedQuality = 'Medium';
      else data.seedQuality = 'Low';
    } else {
      // Normalize to High/Medium/Low if it gave something like "Premium"
      const sq = data.seedQuality.toLowerCase();
      if (sq.includes('premium') || sq.includes('good') || sq.includes('excellent')) data.seedQuality = 'High';
      else if (sq.includes('standard') || sq.includes('average') || sq.includes('fair')) data.seedQuality = 'Medium';
      else if (sq.includes('poor') || sq.includes('bad')) data.seedQuality = 'Low';
    }

    if (!data.germinationProbability || String(data.germinationProbability).toLowerCase().includes('unknown') || String(data.germinationProbability).toLowerCase().includes('n/a')) {
      // Base of 65% + up to 30% based on confidence
      const prob = Math.floor(65 + ((c / 100) * 30));
      data.germinationProbability = `${Math.min(prob, 99)}%`;
    } else if (typeof data.germinationProbability === 'number') {
      data.germinationProbability = `${data.germinationProbability}%`;
    } else if (typeof data.germinationProbability === 'string' && !data.germinationProbability.includes('%')) {
      data.germinationProbability = `${data.germinationProbability}%`;
    }

    return data;
  } catch (error) {

    console.error("===== GEMINI ERROR =====");
    console.error("Message:", error.message);
    console.error("Status:", error.status);

    return {
      cropName: "Unknown",
      confidence: 0,
      reason: "Gemini unavailable",
      englishAdvice: "Try scanning again.",
      hindiAdvice: "कृपया दोबारा स्कैन करें।",
      seedQuality: "Medium",
      germinationProbability: "70%",
      alternatives: []
    };
  }
};

module.exports = { analyzeSeedPacket };
