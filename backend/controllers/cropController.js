const { calculateSuitability } = require('../utils/aiRuleEngine');
const { evaluateClimateRisks } = require('../utils/climateRiskEngine');
const { getRegionRecommendation } = require('../utils/regionRecommendation');
const { generateRecommendation } = require('../utils/aiRecommendation');
const { calculateDiseaseProbabilities } = require('../utils/diseaseRiskEngine');
const { analyzeSeedPacket } = require('../utils/geminiVision');
const Crop = require('../models/Crop'); // Use DB model

// Mock crop data (since we are not connecting DB by default to avoid errors without URI)
const mockCrops = {
  'Wheat': {
    name: 'Wheat',
    growthStages: [
      { stage: 'Germination', durationDays: 7 },
      { stage: 'Vegetative', durationDays: 45 },
      { stage: 'Flowering', durationDays: 15 },
      { stage: 'Fruiting', durationDays: 30 },
      { stage: 'Harvest', durationDays: 10 }
    ],
    waterRequirement: 'Medium',
    expectedYield: '3-4 tons/hectare',
    diseases: ['Rust', 'Smut', 'Blight'],
    harvestDays: 107,
    suitableRegions: ['Punjab', 'Haryana', 'Uttar Pradesh'],
    idealTemperatureRange: { min: 10, max: 25 },
    idealRainfallRange: { min: 450, max: 650 }
  },
  'Rice': {
    name: 'Rice',
    growthStages: [
      { stage: 'Germination', durationDays: 10 },
      { stage: 'Vegetative', durationDays: 50 },
      { stage: 'Flowering', durationDays: 20 },
      { stage: 'Fruiting', durationDays: 30 },
      { stage: 'Harvest', durationDays: 10 }
    ],
    waterRequirement: 'High',
    expectedYield: '4-5 tons/hectare',
    diseases: ['Blast', 'Bacterial Leaf Blight'],
    harvestDays: 120,
    suitableRegions: ['West Bengal', 'Punjab', 'Uttar Pradesh', 'Andhra Pradesh'],
    idealTemperatureRange: { min: 20, max: 35 },
    idealRainfallRange: { min: 1000, max: 1500 }
  },
  'Cotton': {
    name: 'Cotton',
    growthStages: [
      { stage: 'Germination', durationDays: 10 },
      { stage: 'Vegetative', durationDays: 60 },
      { stage: 'Flowering', durationDays: 30 },
      { stage: 'Boll Development', durationDays: 40 },
      { stage: 'Harvest', durationDays: 20 }
    ],
    waterRequirement: 'Medium',
    expectedYield: '2-3 tons/hectare',
    diseases: ['Bollworm', 'Whitefly'],
    harvestDays: 160,
    suitableRegions: ['Gujarat', 'Maharashtra', 'Telangana'],
    idealTemperatureRange: { min: 21, max: 30 },
    idealRainfallRange: { min: 500, max: 700 }
  },
  'Maize': {
    name: 'Maize',
    growthStages: [
      { stage: 'Germination', durationDays: 7 },
      { stage: 'Vegetative', durationDays: 40 },
      { stage: 'Flowering', durationDays: 15 },
      { stage: 'Fruiting', durationDays: 25 },
      { stage: 'Harvest', durationDays: 10 }
    ],
    waterRequirement: 'Medium',
    expectedYield: '5-6 tons/hectare',
    diseases: ['Stalk Rot', 'Leaf Blight'],
    harvestDays: 97,
    suitableRegions: ['Karnataka', 'Madhya Pradesh', 'Bihar'],
    idealTemperatureRange: { min: 18, max: 27 },
    idealRainfallRange: { min: 500, max: 800 }
  },
  'Soybean': {
    name: 'Soybean',
    growthStages: [
      { stage: 'Germination', durationDays: 7 },
      { stage: 'Vegetative', durationDays: 35 },
      { stage: 'Flowering', durationDays: 15 },
      { stage: 'Pod Development', durationDays: 30 },
      { stage: 'Harvest', durationDays: 10 }
    ],
    waterRequirement: 'Medium',
    expectedYield: '2-3 tons/hectare',
    diseases: ['Rust', 'Charcoal Rot'],
    harvestDays: 97,
    suitableRegions: ['Madhya Pradesh', 'Maharashtra', 'Rajasthan'],
    idealTemperatureRange: { min: 20, max: 30 },
    idealRainfallRange: { min: 600, max: 850 }
  },
  'Mustard': {
    name: 'Mustard',
    growthStages: [
      { stage: 'Germination', durationDays: 7 },
      { stage: 'Vegetative', durationDays: 35 },
      { stage: 'Flowering', durationDays: 25 },
      { stage: 'Pod Development', durationDays: 40 },
      { stage: 'Harvest', durationDays: 10 }
    ],
    waterRequirement: 'Low',
    expectedYield: '1.5-2.5 tons/hectare',
    diseases: ['White Rust', 'Alternaria Blight'],
    harvestDays: 117,
    suitableRegions: ['Rajasthan', 'Haryana', 'Madhya Pradesh', 'Punjab'],
    idealTemperatureRange: { min: 10, max: 25 },
    idealRainfallRange: { min: 250, max: 400 }
  },
  'Barley': {
    name: 'Barley',
    growthStages: [
      { stage: 'Germination', durationDays: 7 },
      { stage: 'Vegetative', durationDays: 40 },
      { stage: 'Flowering', durationDays: 15 },
      { stage: 'Fruiting', durationDays: 35 },
      { stage: 'Harvest', durationDays: 10 }
    ],
    waterRequirement: 'Low',
    expectedYield: '2.5-3.5 tons/hectare',
    diseases: ['Rust', 'Powdery Mildew'],
    harvestDays: 107,
    suitableRegions: ['Uttar Pradesh', 'Rajasthan', 'Madhya Pradesh'],
    idealTemperatureRange: { min: 12, max: 25 },
    idealRainfallRange: { min: 300, max: 500 }
  },
  'Chickpea': {
    name: 'Chickpea',
    growthStages: [
      { stage: 'Germination', durationDays: 8 },
      { stage: 'Vegetative', durationDays: 45 },
      { stage: 'Flowering', durationDays: 20 },
      { stage: 'Pod Development', durationDays: 40 },
      { stage: 'Harvest', durationDays: 12 }
    ],
    waterRequirement: 'Low',
    expectedYield: '1.5-2 tons/hectare',
    diseases: ['Wilt', 'Blight'],
    harvestDays: 125,
    suitableRegions: ['Madhya Pradesh', 'Maharashtra', 'Rajasthan'],
    idealTemperatureRange: { min: 15, max: 28 },
    idealRainfallRange: { min: 350, max: 550 }
  },
  'Tomato': {
    name: 'Tomato',
    growthStages: [
      { stage: 'Germination', durationDays: 10 },
      { stage: 'Vegetative', durationDays: 30 },
      { stage: 'Flowering', durationDays: 20 },
      { stage: 'Fruiting', durationDays: 30 },
      { stage: 'Harvest', durationDays: 15 }
    ],
    waterRequirement: 'High',
    expectedYield: '20-25 tons/hectare',
    diseases: ['Blight', 'Leaf Curl'],
    harvestDays: 105,
    suitableRegions: ['Maharashtra', 'Karnataka', 'Andhra Pradesh'],
    idealTemperatureRange: { min: 20, max: 28 },
    idealRainfallRange: { min: 400, max: 600 }
  },
  'Sugarcane': {
    name: 'Sugarcane',
    growthStages: [
      { stage: 'Germination', durationDays: 30 },
      { stage: 'Tillering', durationDays: 60 },
      { stage: 'Grand Growth', durationDays: 120 },
      { stage: 'Ripening', durationDays: 90 },
      { stage: 'Harvest', durationDays: 30 }
    ],
    waterRequirement: 'Very High',
    expectedYield: '60-80 tons/hectare',
    diseases: ['Red Rot', 'Smut'],
    harvestDays: 330,
    suitableRegions: ['Uttar Pradesh', 'Maharashtra', 'Karnataka'],
    idealTemperatureRange: { min: 20, max: 35 },
    idealRainfallRange: { min: 1100, max: 1500 }
  },
  'Potato': {
    name: 'Potato',
    growthStages: [
      { stage: 'Sprouting', durationDays: 15 },
      { stage: 'Vegetative', durationDays: 30 },
      { stage: 'Tuber Initiation', durationDays: 20 },
      { stage: 'Tuber Bulking', durationDays: 40 },
      { stage: 'Harvest', durationDays: 15 }
    ],
    waterRequirement: 'Medium',
    expectedYield: '20-30 tons/hectare',
    diseases: ['Late Blight', 'Scab'],
    harvestDays: 120,
    suitableRegions: ['Uttar Pradesh', 'West Bengal', 'Bihar'],
    idealTemperatureRange: { min: 15, max: 25 },
    idealRainfallRange: { min: 300, max: 500 }
  },
  'Onion': {
    name: 'Onion',
    growthStages: [
      { stage: 'Germination', durationDays: 15 },
      { stage: 'Vegetative', durationDays: 40 },
      { stage: 'Bulb Formation', durationDays: 30 },
      { stage: 'Bulb Maturation', durationDays: 35 },
      { stage: 'Harvest', durationDays: 10 }
    ],
    waterRequirement: 'Medium',
    expectedYield: '15-25 tons/hectare',
    diseases: ['Purple Blotch', 'Basal Rot'],
    harvestDays: 130,
    suitableRegions: ['Maharashtra', 'Karnataka', 'Gujarat'],
    idealTemperatureRange: { min: 15, max: 25 },
    idealRainfallRange: { min: 350, max: 550 }
  },
  'Clusterbean Fallback': {
    name: 'Cluster Beans (Guar)',
    growthStages: [
      { stage: 'Germination', durationDays: 7 },
      { stage: 'Vegetative', durationDays: 30 },
      { stage: 'Flowering', durationDays: 20 },
      { stage: 'Pod Formation', durationDays: 25 },
      { stage: 'Harvest', durationDays: 15 }
    ],
    waterRequirement: 'Low',
    expectedYield: '1-2 tons/hectare',
    diseases: ['Bacterial Blight', 'Root Rot'],
    harvestDays: 97,
    suitableRegions: ['Rajasthan', 'Haryana', 'Gujarat'],
    idealTemperatureRange: { min: 25, max: 35 },
    idealRainfallRange: { min: 200, max: 400 }
  }
};


const normalizeCropName = (name) => {
  if (!name) return null;
  const lowerName = String(name).toLowerCase().trim();

  const normalizationMap = {
    'paddy': 'Rice',
    'corn': 'Maize',
    'chana': 'Chickpea',
    'aloo': 'Potato',
    'potatoes': 'Potato',
    'onion seeds': 'Onion',
    'wheat seeds': 'Wheat',
    'rice seeds': 'Rice'
  };

  if (normalizationMap[lowerName]) {
    return normalizationMap[lowerName];
  }

  return lowerName.charAt(0).toUpperCase() + lowerName.slice(1);
};

const getCropInfo = async (req, res) => {
  try {
    const { cropName: clientCropName, location, weather, image } = req.body;

    let cropName = clientCropName;
    let geminiData = null;

    // 1. Run Gemini Vision if enabled and image provided
    if (image && process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here') {
      geminiData = await analyzeSeedPacket(image);
      if (geminiData && geminiData.cropName) {
        if (geminiData.cropName.toLowerCase() === 'unknown') {
          return res.status(400).json({ message: 'Could not identify crop from image' });
        }
        cropName = geminiData.cropName; // Override with Gemini detection
      }
    }

    let cropData;

    // Simulate DB fetch or real DB fetch
    if (process.env.MONGO_URI && process.env.MONGO_URI !== 'your_mongodb_connection_string_here') {
      try {
        if (cropName === 'Clusterbean Fallback') {
          cropData = mockCrops['Clusterbean Fallback'];
        } else {
          cropData = await Crop.findOne({ name: new RegExp('^' + cropName + '$', 'i') }).lean();
        }
      } catch (dbError) {
        console.error('DB fetch error, falling back to mock:', dbError);
        cropData = mockCrops[cropName] || Object.values(mockCrops)[0]; // Safest fallback
      }
    } else {
      cropData = mockCrops[cropName] || Object.values(mockCrops)[0];
    }

    // ✅ Always prefer Gemini data
    if (geminiData) {
      cropData = {
        name: geminiData.cropName || cropData?.name || "Unknown",

        growthStages:
          geminiData.growthStages ||
          cropData?.growthStages ||
          [],

        waterRequirement:
          geminiData.waterRequirement ||
          cropData?.waterRequirement ||
          "Unknown",

        expectedYield:
          geminiData.expectedYield ||
          cropData?.expectedYield ||
          "Unknown",

        diseases:
          geminiData.diseases ||
          cropData?.diseases ||
          [],

        harvestDays:
          geminiData.harvestDays ||
          cropData?.harvestDays ||
          0,

        suitableRegions:
          geminiData.suitableRegions ||
          cropData?.suitableRegions ||
          [],

        idealTemperatureRange:
          geminiData.idealTemperatureRange ||
          cropData?.idealTemperatureRange ||
          { min: 0, max: 0 },

        idealRainfallRange:
          geminiData.idealRainfallRange ||
          cropData?.idealRainfallRange ||
          { min: 0, max: 0 }
      };
    }

    if (!cropData && !geminiData) {
      return res.status(404).json({ message: 'Crop not found in dataset' });
    }

    // Process Region Recommendations
    const regionContext = getRegionRecommendation(location?.region || 'Unknown', cropName);

    // Evaluate Climate Risks
    const climateRisks = evaluateClimateRisks(weather, cropData);

    // Disease Risk Engine
    const detailedDiseaseRisks = calculateDiseaseProbabilities(cropData.diseases, weather);

    // AI Rule Engine - Suitability Score & Breakdown
    const suitabilityData = calculateSuitability(cropData, weather, location?.region);
    const suitabilityScore = suitabilityData.score;
    const suitabilityBreakdown = suitabilityData.breakdown;

    // Calculate real suitability for all possible alternatives
    const allCalculatedAlts = [];
    Object.values(mockCrops).forEach(c => {
      if (c.name.toLowerCase() !== cropData.name.toLowerCase()) {
        const altData = calculateSuitability(c, weather, location?.region);
        let bestFactor = altData.breakdown.filter(f => f.impact > 0).sort((a, b) => b.impact - a.impact)[0];
        const reason = bestFactor ? `Strong ${bestFactor.factor.toLowerCase()}` : 'Viable substitute';

        allCalculatedAlts.push({
          name: c.name, score: altData.score, reason,
          yieldEstimate: c.expectedYield, waterRequirement: c.waterRequirement,
          harvestDays: c.harvestDays, diseaseRisks: c.diseases || []
        });
      }
    });

    let topAlternatives = [];

    // Prioritize Gemini Vision suggestions if they exist in our database
    if (geminiData && geminiData.alternatives && geminiData.alternatives.length > 0) {
      geminiData.alternatives.forEach(alt => {
        const matched = allCalculatedAlts.find(c => c.name.toLowerCase() === alt.toLowerCase());
        if (matched && topAlternatives.length < 3) {
          matched.reason = 'AI Vision Suggestion';
          topAlternatives.push(matched);
        }
      });
    }

    // Fill remaining slots with the highest scoring valid crops
    allCalculatedAlts.sort((a, b) => b.score - a.score);
    for (let alt of allCalculatedAlts) {
      if (topAlternatives.length >= 3) break;
      if (!topAlternatives.find(t => t.name === alt.name)) {
        topAlternatives.push(alt);
      }
    }

    // Generate AI Farming Advice
    let farmingAdvice;
    if (geminiData && geminiData.englishAdvice && geminiData.hindiAdvice) {
      farmingAdvice = {
        english: geminiData.englishAdvice,
        hindi: geminiData.hindiAdvice
      };
    } else {
      farmingAdvice = generateRecommendation({
        cropName,
        suitabilityScore,
        climateRisks,
        regionContext,
        weather
      });
    }

    // ✅ Final response JSON
    res.json({
      cropName: cropData.name,
      growthStages: cropData.growthStages,
      yieldEstimate: cropData.expectedYield,
      waterRequirement: cropData.waterRequirement,
      diseaseRisks: detailedDiseaseRisks,
      harvestTime: cropData.harvestDays,
      suitabilityScore,
      suitabilityBreakdown,
      climateRisks,
      farmingAdvice,
      alternativeCrops: topAlternatives,
      geminiAnalysis: geminiData ? {
        confidence: geminiData.confidence,
        reason: geminiData.reason,
        seedQuality: geminiData.seedQuality,
        germinationProbability: geminiData.germinationProbability
      } : null
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = {
  getCropInfo
};

