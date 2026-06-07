export const simulateScan = () => {
  return new Promise((resolve) => {
    // Simulate API delay
    setTimeout(() => {
      const sampleCrops = ['Wheat', 'Rice', 'Cotton', 'Maize', 'Soybean'];
      const randomIndex = Math.floor(Math.random() * sampleCrops.length);
      resolve({
        cropName: sampleCrops[randomIndex],
        confidence: (Math.random() * (0.99 - 0.85) + 0.85).toFixed(2), // 85% to 99%
      });
    }, 2000); // 2 seconds delay
  });
};
