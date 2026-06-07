const calculateDiseaseProbabilities = (diseases, weather) => {
  if (!diseases || diseases.length === 0) return [];

  const temp = weather?.temperature || 25;
  const humidity = weather?.humidity || 50;

  return diseases.map(disease => {
    let probability = 10; // Base risk

    // General fungal/bacterial rules
    if (humidity > 80) probability += 40;
    else if (humidity > 60) probability += 20;

    if (temp >= 20 && temp <= 30) probability += 25;
    else if (temp > 30) probability -= 10; // Extreme heat kills some pathogens

    // Disease specific tweaks
    const nameLower = disease.toLowerCase();
    if (nameLower.includes('rust')) {
      if (humidity > 70) probability += 15;
    } else if (nameLower.includes('mildew')) {
      if (humidity > 60 && temp < 25) probability += 20;
    } else if (nameLower.includes('blight')) {
      if (temp > 25 && humidity > 75) probability += 20;
    }

    // Clamp between 5 and 95
    probability = Math.max(5, Math.min(95, probability));

    return {
      name: disease,
      probability: Math.round(probability)
    };
  }).sort((a, b) => b.probability - a.probability);
};

module.exports = {
  calculateDiseaseProbabilities
};
