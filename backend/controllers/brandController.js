const { GoogleGenerativeAI } = require("@google/generative-ai");

const analyzeBrand = async (req, res) => {
  const { companyName, cropName } = req.body;

  if (!companyName || !cropName) {
    return res.status(400).json({ success: false, message: 'companyName and cropName are required' });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  // Fallback mock data
  const fallbackData = [
    {
      brand: companyName,
      price: 1500,
      quality: 'High',
      quantity: '10kg',
      germinationRate: '85%',
      yieldPotential: '1.5 tons/ha',
      pricingTrends: 'Prices have remained stable over the last 6 months.',
      farmerReviews: 'Good drought resistance but slightly expensive.'
    },
    {
      brand: 'AgriPro Seeds',
      price: 1350,
      quality: 'Medium',
      quantity: '10kg',
      germinationRate: '80%',
      yieldPotential: '1.2 tons/ha',
      pricingTrends: 'Slightly cheaper, very popular in northern regions.',
      farmerReviews: 'Affordable but lower yield in dry conditions.'
    },
    {
      brand: 'GreenYield Corp',
      price: 1650,
      quality: 'Premium',
      quantity: '10kg',
      germinationRate: '92%',
      yieldPotential: '1.8 tons/ha',
      pricingTrends: 'Premium pricing, steadily increasing due to high demand.',
      farmerReviews: 'Excellent germination rate, highly recommended for fertile soils.'
    }
  ];

  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return res.json({ success: true, isFallback: true, data: fallbackData });
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    
    const prompt = `
    You are an expert agricultural economist. 
    The user is asking about the seed brand "${companyName}" for the crop "${cropName}".
    Compare "${companyName}" with two other real or realistic competitive seed brands that produce "${cropName}".
    
    Return exactly 3 objects in a JSON array. Each object MUST have these exact keys:
    - "brand" (string, the name of the company)
    - "price" (number, estimated price in INR for a standard 10kg bag)
    - "quality" (string, e.g., 'Medium', 'High', 'Premium')
    - "quantity" (string, always '10kg')
    - "germinationRate" (string, e.g., '88%')
    - "yieldPotential" (string, e.g., '1.6 tons/ha')
    - "pricingTrends" (string, 1-2 sentences on recent price changes)
    - "farmerReviews" (string, 1-2 sentences summarizing general farmer sentiment)

    Make the data realistic for the Indian agricultural market.
    Return ONLY valid JSON. No markdown formatting, no backticks.
    `;

    const modelsToTry = ['gemini-2.5-flash', 'gemini-1.5-flash', 'gemini-flash-latest'];
    let parsedData = null;

    for (let i = 0; i < modelsToTry.length; i++) {
      const currentModelName = modelsToTry[i];
      try {
        const model = genAI.getGenerativeModel({ model: currentModelName });
        const result = await model.generateContent(prompt);
        let text = result.response.text().trim();
        
        // Clean up potential markdown formatting from Gemini
        if (text.startsWith('\`\`\`json')) {
          text = text.substring(7, text.length - 3).trim();
        } else if (text.startsWith('\`\`\`')) {
          text = text.substring(3, text.length - 3).trim();
        }

        parsedData = JSON.parse(text);
        break; // Success, break out of retry loop
      } catch (err) {
        console.log(`Brand Analysis Attempt ${i + 1} Failed with model ${currentModelName}. Error: ${err.message}`);
        if (i === modelsToTry.length - 1) {
          throw new Error("Gemini overloaded after trying all fallback models");
        }
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }

    res.json({ success: true, isFallback: false, data: parsedData });

  } catch (error) {
    console.error('Gemini Brand Analysis Error:', error.message);
    res.json({ success: true, isFallback: true, data: fallbackData });
  }
};

module.exports = { analyzeBrand };
