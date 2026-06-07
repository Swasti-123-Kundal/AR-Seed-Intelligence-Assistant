const regionMapping = {
  'punjab': ['Wheat', 'Rice'],
  'maharashtra': ['Cotton', 'Soybean'],
  'rajasthan': ['Bajra', 'Mustard', 'Soybean'],
  'uttar pradesh': ['Wheat', 'Rice'],
  'west bengal': ['Rice'],
  'gujarat': ['Cotton'],
  'karnataka': ['Maize'],
  'madhya pradesh': ['Maize', 'Soybean']
};

const getRegionRecommendation = (region, cropName) => {
  const normalizedRegion = region.toLowerCase();
  const recommendedCrops = regionMapping[normalizedRegion] || [];

  const isHighlyRecommended = recommendedCrops.includes(cropName);

  return {
    region,
    isHighlyRecommended,
    alternativeCrops: recommendedCrops.filter(c => c !== cropName),
    message: isHighlyRecommended 
      ? `This region is highly suitable for ${cropName}.` 
      : `While possible, ${cropName} is not the primary recommended crop for ${region}. Consider alternatives.`
  };
};

module.exports = {
  getRegionRecommendation
};
