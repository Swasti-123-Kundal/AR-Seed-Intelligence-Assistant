const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('../config/db');
const Crop = require('../models/Crop');

dotenv.config();

connectDB();

const crops = [
  {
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
  {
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
  {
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
  {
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
  {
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
  {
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
  {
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
  {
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
  {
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
  {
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
  {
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
  {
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
  }
];

const importData = async () => {
  try {
    await Crop.deleteMany();
    await Crop.insertMany(crops);
    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`${error}`);
    process.exit(1);
  }
};

importData();
