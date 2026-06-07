import React from 'react';
import { ThermometerSun, Snowflake, CloudRain, Droplets, Bug } from 'lucide-react';
import './ARDashboard3D.css';

const WeatherControlHUD = ({ activeEvent, onTriggerEvent }) => {
  const buttons = [
    { id: 'heat', label: 'High Temp', icon: ThermometerSun, color: 'text-orange-500', border: 'border-orange-500' },
    { id: 'freeze', label: 'Low Temp', icon: Snowflake, color: 'text-cyan-300', border: 'border-cyan-300' },
    { id: 'drought', label: 'Low Rainfall', icon: CloudRain, color: 'text-yellow-600', border: 'border-yellow-600' },
    { id: 'humidity', label: 'High Humidity', icon: Droplets, color: 'text-blue-500', border: 'border-blue-500' },
    { id: 'disease', label: 'Disease Risk', icon: Bug, color: 'text-purple-500', border: 'border-purple-500' }
  ];

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-6 z-[100] pointer-events-auto">
      {buttons.map((btn) => {
        const isActive = activeEvent === btn.id;
        const Icon = btn.icon;
        return (
          <button
            key={btn.id}
            onClick={() => onTriggerEvent(isActive ? null : btn.id)}
            className={`hud-card px-6 py-3 flex items-center gap-3 transition-all duration-300 hud-glitch ${
              isActive ? `${btn.border} ${btn.color} shadow-[0_0_20px_currentColor] scale-110` : 'border-white/20 opacity-80 hover:opacity-100'
            }`}
          >
            <Icon size={20} />
            <span className="text-sm font-bold uppercase tracking-widest">{btn.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default WeatherControlHUD;
