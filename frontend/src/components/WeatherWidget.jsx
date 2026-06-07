import React from 'react';
import { Thermometer, Droplets, CloudRain } from 'lucide-react';

const WeatherWidget = ({ weather }) => {
  if (!weather) return null;

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20 text-white shadow-lg">
      <h3 className="text-sm font-semibold mb-3 opacity-80 uppercase tracking-wider">Current Weather</h3>
      <div className="flex justify-between items-center space-x-4">
        <div className="flex flex-col items-center">
          <Thermometer className="text-orange-400 mb-1" size={20} />
          <span className="font-bold">{weather.temperature}°C</span>
        </div>
        <div className="flex flex-col items-center">
          <Droplets className="text-blue-400 mb-1" size={20} />
          <span className="font-bold">{weather.humidity}%</span>
        </div>
        <div className="flex flex-col items-center">
          <CloudRain className="text-blue-300 mb-1" size={20} />
          <span className="font-bold">{weather.rainfall}mm</span>
        </div>
      </div>
    </div>
  );
};

export default WeatherWidget;
