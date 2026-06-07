const generateRecommendation = ({ cropName, suitabilityScore, climateRisks, regionContext, weather }) => {
  let englishAdvice = `Based on the analysis, ${cropName} has a suitability score of ${suitabilityScore}/100 for your area. `;
  let hindiAdvice = `विश्लेषण के आधार पर, आपके क्षेत्र के लिए ${cropName} का अनुकूलता स्कोर 100 में से ${suitabilityScore} है। `;

  if (suitabilityScore >= 80) {
    englishAdvice += "Conditions are excellent for planting. ";
    hindiAdvice += "बुवाई के लिए परिस्थितियाँ उत्कृष्ट हैं। ";
  } else if (suitabilityScore >= 50) {
    englishAdvice += "Conditions are moderate. Proceed with caution and follow risk mitigation strategies. ";
    hindiAdvice += "परिस्थितियाँ मध्यम हैं। सावधानी से आगे बढ़ें और जोखिम कम करने की रणनीतियों का पालन करें। ";
  } else {
    englishAdvice += "Conditions are poor. It is highly recommended to consider alternative crops. ";
    hindiAdvice += "परिस्थितियाँ खराब हैं। वैकल्पिक फसलों पर विचार करने की अत्यधिक अनुशंसा की जाती है। ";
  }

  if (climateRisks.length > 0) {
    englishAdvice += `Please note the following risks: ${climateRisks.map(r => r.type).join(', ')}. `;
    hindiAdvice += `कृपया निम्नलिखित जोखिमों पर ध्यान दें: ${climateRisks.map(r => r.type).join(', ')}. `;
  }

  if (!regionContext.isHighlyRecommended && regionContext.alternativeCrops.length > 0) {
    englishAdvice += `Consider these alternatives for your region: ${regionContext.alternativeCrops.join(', ')}.`;
    hindiAdvice += `अपने क्षेत्र के लिए इन विकल्पों पर विचार करें: ${regionContext.alternativeCrops.join(', ')}।`;
  }

  return {
    english: englishAdvice,
    hindi: hindiAdvice
  };
};

module.exports = {
  generateRecommendation
};
