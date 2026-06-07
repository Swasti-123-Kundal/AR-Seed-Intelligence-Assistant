import React from 'react';
import { Droplets, TrendingUp, Activity, ShieldAlert } from 'lucide-react';
import './ARDashboard3D.css';

export const TopLeftPanel = ({ cropName }) => {
  return (
    <div className="absolute top-8 left-8 z-[100] pointer-events-auto">
      <div className="text-[#00ffd5] hud-font-display text-2xl font-black tracking-widest uppercase hud-glow mb-1">
        LIVE AR CROP SIMULATOR
      </div>
      <div className="text-white hud-font-mono text-lg uppercase tracking-[0.2em] opacity-90">
        {cropName} GROWTH JOURNEY
      </div>
    </div>
  );
};

export const LeftFloatingCards = ({ data }) => {
  return (
    <div className="absolute left-8 top-1/3 flex flex-col gap-8 z-50 pointer-events-auto">
      {/* Water Requirement */}
      <div className="hud-card p-6 w-72">
        <div className="flex items-center text-xs uppercase font-bold tracking-widest mb-3 opacity-80 text-[#00b8ff]">
          <Droplets size={16} className="mr-3" /> Water Requirement
        </div>
        <div className="text-2xl font-black text-white">{data?.waterRequirement || 'Medium'}</div>
      </div>

      {/* Yield Estimate */}
      <div className="hud-card p-6 w-72">
        <div className="flex items-center text-xs uppercase font-bold tracking-widest mb-3 opacity-80 text-[#00b8ff]">
          <TrendingUp size={16} className="mr-3" /> Yield Estimate
        </div>
        <div className="text-2xl font-black text-white">{data?.yieldEstimate || '1.5 – 2.5 tons/hectare'}</div>
      </div>
    </div>
  );
};

export const RightFloatingCards = ({ data }) => {
  const suitability = data?.suitabilityScore || 85;

  return (
    <div className="absolute right-8 top-1/3 flex flex-col gap-8 z-50 pointer-events-auto items-end">
      {/* Suitability Score */}
      <div className="hud-card p-6 w-72">
        <div className="flex items-center text-xs uppercase font-bold tracking-widest mb-3 opacity-80 text-[#39ff14]">
          <Activity size={16} className="mr-3" /> Suitability Score
        </div>
        <div className="text-4xl font-black hud-font-display text-[#39ff14] hud-text-flicker">
          {suitability}<span className="text-2xl text-white/50">/100</span>
        </div>
      </div>

      {/* Pathogen Risk */}
      <div className="hud-card p-6 w-72 border-orange-500">
        <div className="flex items-center text-xs uppercase font-bold tracking-widest mb-3 opacity-80 text-orange-500">
          <ShieldAlert size={16} className="mr-3" /> Pathogen Risk
        </div>
        <div className="flex justify-between items-end">
          <div className="text-2xl font-bold text-white">Late Blight</div>
          <div className="text-3xl font-black text-orange-500">5%</div>
        </div>
      </div>
    </div>
  );
};
