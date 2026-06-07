import React from 'react';
import './ARDashboard3D.css';

const TimelineHUD = ({ currentStage, setStage }) => {
  const stages = [
    { label: 'Germination', days: 15 },
    { label: 'Vegetative', days: 30 },
    { label: 'Flowering', days: 15 },
    { label: 'Fruiting', days: 20 },
    { label: 'Harvest', days: 10 }
  ];

  const totalDays = stages.reduce((acc, s) => acc + s.days, 0);
  const currentDays = stages.slice(0, currentStage + 1).reduce((acc, s) => acc + s.days, 0);

  return (
    <div className="absolute bottom-28 left-1/2 -translate-x-1/2 w-[900px] max-w-[95vw] z-[100] pointer-events-auto">
      <div className="hud-card p-6 border-t-4 border-t-[#00ffd5]">
        
        <div className="flex justify-between items-end mb-6">
          <div>
            <div className="text-xs text-[#00b8ff] font-bold uppercase tracking-[0.2em] mb-1">
              CURRENT STAGE
            </div>
            <div className="flex items-center gap-4">
              <div className="text-4xl text-white hud-font-display tracking-widest uppercase hud-glow">
                {stages[currentStage].label}
              </div>
              <div className="text-lg text-black bg-[#00ffd5] font-black px-3 py-1 rounded-sm">
                STAGE {currentStage + 1}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-[#00ffd5] font-bold uppercase tracking-[0.2em] mb-1">Day Counter</div>
            <div className="text-[#00ffd5] font-mono text-3xl font-black hud-glow">{currentDays} <span className="text-lg text-white/50">/ {totalDays}</span></div>
          </div>
        </div>

        <div className="relative w-full h-4 bg-black/80 border border-white/20 rounded-full overflow-hidden">
          <input 
            type="range" 
            min="0" 
            max={stages.length - 1} 
            value={currentStage}
            onChange={(e) => setStage(parseInt(e.target.value))}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          
          {/* Neon Track */}
          <div 
            className="absolute top-0 left-0 h-full bg-[#00ffd5] shadow-[0_0_20px_#00ffd5] transition-all duration-300 rounded-full"
            style={{ width: `${(currentStage / (stages.length - 1)) * 100}%` }}
          />
        </div>

        <div className="flex justify-between mt-4 px-2">
          {stages.map((s, i) => (
            <div 
              key={i} 
              className={`text-xs uppercase tracking-[0.15em] transition-all duration-300 font-bold ${
                i === currentStage ? 'text-[#00ffd5] hud-glow scale-110' : i < currentStage ? 'text-[#00b8ff]' : 'text-slate-500'
              }`}
            >
              {s.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TimelineHUD;
