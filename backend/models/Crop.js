const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  growthStages: [{
    stage: String,
    durationDays: Number
  }],
  waterRequirement: {
    type: String, // e.g., "High", "Medium", "Low"
    required: true
  },
  expectedYield: {
    type: String, // e.g., "3-4 tons/hectare"
    required: true
  },
  diseases: [{
    type: String
  }],
  harvestDays: {
    type: Number,
    required: true
  },
  suitableRegions: [{
    type: String
  }],
  idealTemperatureRange: {
    min: Number,
    max: Number
  },
  idealRainfallRange: {
    min: Number,
    max: Number
  }
}, { timestamps: true });

module.exports = mongoose.model('Crop', cropSchema);
