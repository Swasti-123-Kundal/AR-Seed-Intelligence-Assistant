const axios = require('axios');

const getWeatherData = async (req, res) => {
  try {
    const { lat, lon } = req.query;

    if (!lat || !lon) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    const apiKey = process.env.OPENWEATHER_API_KEY;
    
    // Check if real API key is provided
    if (apiKey && apiKey !== 'your_openweather_api_key_here') {
      try {
        const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`);
        
        const data = response.data;
        const weather = {
          temperature: Math.round(data.main.temp),
          humidity: data.main.humidity,
          rainfall: data.rain ? data.rain['1h'] || 0 : 0,
          condition: data.weather[0].main,
          region: data.name,
          lastUpdated: new Date().toISOString()
        };
        
        return res.json(weather);
      } catch (apiError) {
        console.error('OpenWeather API failed, falling back to mock:', apiError.message);
      }
    }

    // Fallback Mock Data: Pseudo-random but deterministic per day/location
    const stateName = req.query.stateName || 'Unknown State';
    const today = new Date().toISOString().split('T')[0];
    const seedStr = `${lat}-${lon}-${today}`;
    
    let seed = 0;
    for (let i = 0; i < seedStr.length; i++) {
      seed = (seed << 5) - seed + seedStr.charCodeAt(i);
      seed = seed & seed;
    }
    const random = () => {
      const x = Math.sin(seed++) * 10000;
      return x - Math.floor(x);
    };

    const mockWeather = {
      temperature: Math.floor(random() * 15) + 20, // 20-35 C
      humidity: Math.floor(random() * 50) + 40,   // 40-90 %
      rainfall: Math.floor(random() * 15),        // 0-15 mm
      condition: random() > 0.5 ? 'Clear' : 'Cloudy',
      region: `${stateName} (Mock)`,
      lastUpdated: new Date().toISOString()
    };

    res.json(mockWeather);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

module.exports = {
  getWeatherData
};
