const calculateSuitability = (cropData, weather, region) => {
  let score = 0;
  const breakdown = [];

  // Base starting score
  score += 50;
  breakdown.push({ factor: "Base Viability", impact: 50 });

  if (weather) {
    const temp = weather.temperature;
    const rain = weather.rainfall;

    // Temperature check
    if (temp >= cropData.idealTemperatureRange.min && temp <= cropData.idealTemperatureRange.max) {
      score += 25;
      breakdown.push({ factor: "Optimal Temperature", impact: 25 });
    } else if (temp > cropData.idealTemperatureRange.max + 5 || temp < cropData.idealTemperatureRange.min - 5) {
      score -= 20;
      breakdown.push({ factor: "Severe Temperature Stress", impact: -20 });
    } else {
      score += 5;
      breakdown.push({ factor: "Suboptimal Temperature", impact: 5 });
    }

    // Rainfall check
    if (rain >= cropData.idealRainfallRange.min && rain <= cropData.idealRainfallRange.max) {
      score += 15;
      breakdown.push({ factor: "Optimal Rainfall", impact: 15 });
    } else if (rain === 0) {
      // Handle dry season / mock data by assuming irrigation
      score -= 5;
      breakdown.push({ factor: "Irrigation Required", impact: -5 });
    } else if (rain > cropData.idealRainfallRange.max) {
      score += 5;
      breakdown.push({ factor: "High Moisture", impact: 5 });
      score -= 10;
      breakdown.push({ factor: "Disease Risk (Moisture)", impact: -10 });
    } else {
      score -= 10;
      breakdown.push({ factor: "Low Rainfall", impact: -10 });
    }
  }

  if (region && cropData.suitableRegions) {
    // Region match check using substring to handle "Punjab (Mock)" etc.
    const isSuitable = cropData.suitableRegions.some(r => region.toLowerCase().includes(r.toLowerCase()));
    if (isSuitable) {
      score += 10;
      breakdown.push({ factor: "Suitable Region", impact: 10 });
    } else {
      score -= 15;
      breakdown.push({ factor: "Suboptimal Region", impact: -15 });
    }
  }

  // Ensure score stays bounded between 0 and 100
  const finalScore = Math.max(0, Math.min(100, score));

  return {
    score: finalScore,
    breakdown
  };
};

module.exports = {
  calculateSuitability
};
