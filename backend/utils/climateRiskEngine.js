const evaluateClimateRisks = (weather, cropData) => {
  const risks = [];

  if (!weather || !cropData) return risks;

  const temp = weather.temperature;
  const rain = weather.rainfall;
  const humidity = weather.humidity || 50;

  if (temp > cropData.idealTemperatureRange.max + 5) {
    risks.push({ type: 'High Temperature Risk', severity: 'High', message: 'Temperatures are excessively high, which may decrease yield.' });
  } else if (temp > cropData.idealTemperatureRange.max) {
    risks.push({ type: 'High Temperature Risk', severity: 'Medium', message: 'Temperatures are above ideal range.' });
  }

  if (temp < 4) {
    risks.push({ type: 'Frost Risk', severity: 'High', message: 'Frost risk detected. Protect young plants.' });
  }

  if (rain < cropData.idealRainfallRange.min - 100) {
    risks.push({ type: 'Low Rainfall Risk', severity: 'High', message: 'Severe rainfall deficit. High irrigation required.' });
  } else if (rain < cropData.idealRainfallRange.min) {
    risks.push({ type: 'Low Rainfall Risk', severity: 'Medium', message: 'Below ideal rainfall. Supplemental irrigation needed.' });
  }

  if (humidity > 80) {
    risks.push({ type: 'Disease Risk Warning', severity: 'High', message: 'High humidity detected. Increased risk for fungal diseases.' });
  }

  return risks;
};

module.exports = {
  evaluateClimateRisks
};
