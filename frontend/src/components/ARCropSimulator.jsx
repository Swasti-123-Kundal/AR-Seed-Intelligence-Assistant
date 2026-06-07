import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Droplets, Thermometer, CloudRain, AlertTriangle, Target, Activity, CheckCircle, Sprout, Leaf, Flower2, Wheat, Sun, ThermometerSun, Circle } from 'lucide-react';

const ARCropSimulator = ({ isOpen, onClose, data, weather }) => {
  const [currentDay, setCurrentDay] = useState(1);
  const [activeCondition, setActiveCondition] = useState(null);

  if (!isOpen || !data) return null;

  // Derive Growth Timeline (Fixed 40-day scale as requested)
  const totalDays = 40;

  const stages = [
    { stage: 'Seed', durationDays: 4 },
    { stage: 'Sprout', durationDays: 10 },
    { stage: 'Vegetative', durationDays: 10 },
    { stage: 'Flowering', durationDays: 10 },
    { stage: 'Harvest', durationDays: 6 }
  ];

  let currentStageIndex = 0;
  let currentStageName = '';

  if (currentDay >= 1 && currentDay <= 4) {
    currentStageIndex = 0;
    currentStageName = 'Seed';
  } else if (currentDay >= 5 && currentDay <= 14) {
    currentStageIndex = 1;
    currentStageName = 'Sprout';
  } else if (currentDay >= 15 && currentDay <= 24) {
    currentStageIndex = 2;
    currentStageName = 'Vegetative';
  } else if (currentDay >= 25 && currentDay <= 34) {
    currentStageIndex = 3;
    currentStageName = 'Flowering';
  } else if (currentDay >= 35) {
    currentStageIndex = 4;
    currentStageName = 'Harvest';
  }

  const progressPercent = currentDay / totalDays;

  // Dynamic Data Recalculation
  let suitabilityScore = data.suitabilityScore || 85;

  // 1. Water Requirement Progression
  let dynamicWater = data.waterRequirement || 'Medium';
  if (currentStageIndex === 0) dynamicWater = 'Low (Seed)';
  if (currentStageIndex === 1) dynamicWater = 'Medium (Sprouting)';
  if (currentStageIndex === 2) dynamicWater = 'High (Vegetative)';
  if (currentStageIndex === 3) dynamicWater = 'Peak (Flowering)';
  if (currentStageIndex === 4) dynamicWater = 'Low (Harvest)';

  // 2. Yield Estimate Progression
  let yieldEstimateStr = data.yieldEstimate || '1.5 - 2.5 tons/ha';
  let dynamicYield = yieldEstimateStr;
  const nums = yieldEstimateStr.match(/(\d+\.?\d*)/g);
  if (nums && nums.length > 0 && currentDay > 4) {
    const scaledNums = nums.map(n => (parseFloat(n) * progressPercent).toFixed(2));
    if (nums.length === 2) {
      dynamicYield = `${scaledNums[0]} - ${scaledNums[1]} tons/ha`;
    } else {
      dynamicYield = `${scaledNums[0]} tons/ha`;
    }
  } else if (currentDay <= 4) {
    dynamicYield = "0.00 tons/ha";
  }

  // 3. Pathogen Risk Progression
  let baseRiskName = data.diseaseRisks && data.diseaseRisks.length > 0 ? data.diseaseRisks[0].name : 'General Risk';
  let baseRiskProb = data.diseaseRisks && data.diseaseRisks.length > 0 ? data.diseaseRisks[0].probability : 5;
  let dynamicRiskProb = Math.floor(baseRiskProb * (0.2 + progressPercent * 0.8));

  // Apply Weather Overrides
  if (activeCondition === 'heat') {
    suitabilityScore = Math.max(0, suitabilityScore - 15);
    dynamicYield += ' (↓20%)';
    dynamicWater = 'Critical (Heat)';
  } else if (activeCondition === 'drought') {
    suitabilityScore = Math.max(0, suitabilityScore - 25);
    dynamicYield += ' (↓30%)';
    dynamicWater = 'Severe Deficit';
  } else if (activeCondition === 'humidity') {
    suitabilityScore = Math.max(0, suitabilityScore - 10);
    dynamicRiskProb = Math.min(100, dynamicRiskProb + 40);
  }

  let riskText = `${baseRiskName} (${dynamicRiskProb}%)`;

  // Render crop visualization based on stage
  const renderCropVisual = () => {
    let Icon = Circle;
    let scale = 1;
    let color = 'text-amber-800';
    let filter = '';
    let yOffset = 0;

    if (currentStageIndex === 0) {
      Icon = Circle; // Not really visible, hidden in soil
      scale = 0;
      yOffset = 50; // Buried deep
    } else if (currentStageIndex === 1) {
      Icon = Sprout;
      scale = 0.8;
      color = 'text-emerald-400';
      yOffset = 10; // Emerging
    } else if (currentStageIndex === 2) {
      Icon = Leaf;
      scale = 1.4;
      color = 'text-green-500';
      yOffset = -10; // Growing up
    } else if (currentStageIndex === 3) {
      Icon = Flower2;
      scale = 1.8;
      color = 'text-pink-400';
      yOffset = -30;
    } else if (currentStageIndex === 4) {
      Icon = Wheat;
      scale = 2.5;
      color = 'text-amber-400';
      yOffset = -50;
      filter = 'drop-shadow(0 0 20px rgba(245, 158, 11, 0.6))';
    }

    // Apply interactive weather effects
    if (activeCondition === 'heat' && currentStageIndex > 0) {
      filter += ' sepia(0.6) hue-rotate(-15deg)';
      color = 'text-orange-500';
      scale *= 0.95;
    } else if (activeCondition === 'drought' && currentStageIndex > 0) {
      filter += ' sepia(0.8) saturate(0.5)';
      color = 'text-amber-700';
      scale *= 0.7; // Shrink significantly
      yOffset += 20; // Droop down
    } else if (activeCondition === 'humidity') {
      filter += ' drop-shadow(0 0 10px rgba(59, 130, 246, 0.6))';
    }

    return (
      <div className="relative w-full h-full flex flex-col items-center justify-end pb-8">
        {/* Floating Overlay */}
        <motion.div
          key={`overlay-${currentStageIndex}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-10 bg-black/60 backdrop-blur-sm border border-emerald-500/30 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-emerald-400 z-30 shadow-[0_0_15px_rgba(16,185,129,0.3)]"
        >
          Stage {currentStageIndex + 1}: {currentStageName}
        </motion.div>

        {/* The Emerging Graphic Container (overflow-visible to pop out of soil) */}
        <div className="relative z-10 h-64 w-64 flex items-end justify-center pb-2">
          <AnimatePresence mode="wait">
            {currentStageIndex > 0 && (
              <motion.div
                key={`${currentStageIndex}-${activeCondition}`}
                initial={{ opacity: 0, scale: scale * 0.5, y: 50 }}
                animate={{ opacity: 1, scale: scale, y: yOffset, filter }}
                exit={{ opacity: 0, scale: scale * 0.5, y: 50 }}
                transition={{ duration: 0.8, type: 'spring', bounce: 0.4 }}
                className={`relative flex flex-col items-center justify-center ${color} transition-colors duration-500`}
                style={{ transformOrigin: 'bottom center' }}
              >
                <Icon size={80} strokeWidth={1.5} />
                {currentStageIndex === 4 && !activeCondition && (
                  <motion.div
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="absolute inset-0 bg-amber-400/20 blur-3xl rounded-full"
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Soil Base Layer */}
        <div className="absolute bottom-0 w-64 h-16 bg-[#3e2723] rounded-[100%] border-t-4 border-[#5d4037] shadow-[0_10px_30px_rgba(0,0,0,0.8)] z-20 flex items-center justify-center overflow-hidden">
          {/* Soil Texture / Detail */}
          <div className="w-full h-full bg-[url('https://www.transparenttextures.com/patterns/dark-dirt.png')] opacity-30 mix-blend-overlay"></div>
          {currentStageIndex === 0 && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="absolute text-amber-800/80 text-[10px] uppercase font-black tracking-widest animate-pulse"
            >
              Seed Planted
            </motion.div>
          )}
        </div>
      </div>
    );
  };

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex flex-col justify-between pointer-events-auto bg-[#0d1117]/80 backdrop-blur-sm"
      >
        {/* Top Controls */}
        <div className="flex justify-between items-start p-6 w-full">
          <div className="bg-black/60 backdrop-blur-md rounded-2xl p-4 border border-emerald-500/30 shadow-[0_0_30px_rgba(16,185,129,0.15)]">
            <h2 className="text-2xl font-black text-white tracking-widest uppercase">{data.cropName}</h2>
            <p className="text-emerald-400 text-sm font-bold tracking-wider">LIVE AR GROWTH SIMULATOR</p>
          </div>
          <button 
            onClick={onClose}
            className="p-3 bg-red-500/80 hover:bg-red-500 backdrop-blur text-white rounded-full transition shadow-lg"
          >
            <X size={24} />
          </button>
        </div>

        {/* Center Canvas (Crop & AR Cards) */}
        <div className="relative flex-1 flex items-center justify-center">
          
          {/* Weather Warnings Overlay */}
          <div className="absolute top-10 left-1/2 -translate-x-1/2 flex gap-3 z-50">
            <AnimatePresence mode="wait">
              {activeCondition === 'heat' && (
                <motion.div initial={{y: -20, opacity: 0}} animate={{y:0, opacity:1}} exit={{y:-20, opacity:0}} className="bg-orange-500/80 backdrop-blur px-6 py-3 rounded-full text-white text-sm font-black tracking-widest uppercase flex items-center shadow-[0_0_20px_rgba(249,115,22,0.5)]">
                  <ThermometerSun size={18} className="mr-2" /> Heat Stress Detected
                </motion.div>
              )}
              {activeCondition === 'drought' && (
                <motion.div initial={{y: -20, opacity: 0}} animate={{y:0, opacity:1}} exit={{y:-20, opacity:0}} className="bg-amber-600/80 backdrop-blur px-6 py-3 rounded-full text-white text-sm font-black tracking-widest uppercase flex items-center shadow-[0_0_20px_rgba(217,119,6,0.5)]">
                  <CloudRain size={18} className="mr-2" /> Drought Stress Detected
                </motion.div>
              )}
              {activeCondition === 'humidity' && (
                <motion.div initial={{y: -20, opacity: 0}} animate={{y:0, opacity:1}} exit={{y:-20, opacity:0}} className="bg-blue-500/80 backdrop-blur px-6 py-3 rounded-full text-white text-sm font-black tracking-widest uppercase flex items-center shadow-[0_0_20px_rgba(59,130,246,0.5)]">
                  <Droplets size={18} className="mr-2" /> High Moisture Warning
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* AR Floating Cards */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
            className="absolute left-4 md:left-20 top-1/4 bg-black/60 backdrop-blur-xl border border-cyan-500/30 p-5 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.37)] w-56"
          >
            <div className="text-cyan-400 flex items-center mb-2 text-[10px] font-black uppercase tracking-widest"><Droplets size={16} className="mr-2"/> Water Req</div>
            <div className={`text-lg font-black ${activeCondition === 'drought' ? 'text-amber-500' : 'text-white'} transition-colors`}>{dynamicWater}</div>
            <div className="w-full h-1 bg-white/10 mt-2 rounded-full overflow-hidden"><motion.div className="h-full bg-cyan-500" initial={{width:0}} animate={{width: activeCondition === 'drought' ? '10%' : `${Math.max(10, progressPercent * 100)}%`}} transition={{duration:0.5}}/></div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
            className="absolute right-4 md:right-20 top-1/4 bg-black/60 backdrop-blur-xl border border-emerald-500/30 p-5 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.37)] w-56"
          >
            <div className="text-emerald-400 flex items-center mb-2 text-[10px] font-black uppercase tracking-widest"><Target size={16} className="mr-2"/> Yield Estimate</div>
            <div className={`text-lg font-black ${activeCondition === 'heat' || activeCondition === 'drought' ? 'text-red-400' : 'text-white'} transition-colors`}>{dynamicYield}</div>
            <div className="w-full h-1 bg-white/10 mt-2 rounded-full overflow-hidden"><motion.div className="h-full bg-emerald-500" initial={{width:0}} animate={{width: `${progressPercent * 100}%`}} transition={{duration:0.5}}/></div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
            className="absolute left-4 md:left-20 bottom-1/4 bg-black/60 backdrop-blur-xl border border-yellow-500/30 p-5 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.37)] w-56"
          >
            <div className="text-yellow-400 flex items-center mb-2 text-[10px] font-black uppercase tracking-widest"><Activity size={16} className="mr-2"/> Suitability</div>
            <div className="text-4xl font-black text-white flex items-baseline gap-1">
              {suitabilityScore}
              <span className="text-lg text-white/50">/100</span>
            </div>
            <div className="w-full h-1 bg-white/10 mt-2 rounded-full overflow-hidden"><motion.div className="h-full bg-yellow-500" initial={{width:0}} animate={{width: `${suitabilityScore}%`}} transition={{duration:0.5}}/></div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
            className="absolute right-4 md:right-20 bottom-1/4 bg-black/60 backdrop-blur-xl border border-purple-500/30 p-5 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.37)] w-56"
          >
            <div className="text-purple-400 flex items-center mb-2 text-[10px] font-black uppercase tracking-widest"><AlertTriangle size={16} className="mr-2"/> Pathogen Risk</div>
            <div className={`text-lg font-black ${activeCondition === 'humidity' ? 'text-red-400' : 'text-white'} transition-colors`}>
              {riskText}
            </div>
            <div className="w-full h-1 bg-white/10 mt-2 rounded-full overflow-hidden"><motion.div className="h-full bg-purple-500" initial={{width:0}} animate={{width: `${dynamicRiskProb}%`}} transition={{duration:0.5}}/></div>
          </motion.div>

          {/* Core Visual */}
          <div className="relative w-64 h-64 flex items-center justify-center mt-12">
            {/* Ground Plane */}
            <div className="absolute bottom-0 w-48 h-8 bg-black/80 rounded-[100%] blur-md scale-y-50 translate-y-8 shadow-[0_0_30px_rgba(0,255,213,0.1)]"></div>
            {renderCropVisual()}
          </div>
        </div>

        {/* Timeline & Weather Controls */}
        <div className="w-full bg-black/80 backdrop-blur-xl border-t border-emerald-500/30 z-50">
          
          {/* Weather Impact Controls */}
          <div className="flex justify-center gap-4 p-4 border-b border-white/10">
            <button 
              onClick={() => setActiveCondition(activeCondition === 'heat' ? null : 'heat')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all border ${activeCondition === 'heat' ? 'bg-orange-500/20 text-orange-400 border-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.3)]' : 'bg-transparent text-white/70 border-white/20 hover:border-orange-500/50 hover:text-orange-400'}`}
            >
              <ThermometerSun size={16} /> High Temp
            </button>
            <button 
              onClick={() => setActiveCondition(activeCondition === 'drought' ? null : 'drought')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all border ${activeCondition === 'drought' ? 'bg-amber-600/20 text-amber-500 border-amber-600 shadow-[0_0_15px_rgba(217,119,6,0.3)]' : 'bg-transparent text-white/70 border-white/20 hover:border-amber-500/50 hover:text-amber-500'}`}
            >
              <CloudRain size={16} /> Low Rainfall
            </button>
            <button 
              onClick={() => setActiveCondition(activeCondition === 'humidity' ? null : 'humidity')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all border ${activeCondition === 'humidity' ? 'bg-blue-500/20 text-blue-400 border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.3)]' : 'bg-transparent text-white/70 border-white/20 hover:border-blue-500/50 hover:text-blue-400'}`}
            >
              <Droplets size={16} /> High Humidity
            </button>
          </div>

          <div className="max-w-5xl mx-auto p-6 md:p-8 pb-10">
            <div className="flex justify-between mb-4 px-2 items-end">
              <div>
                <span className="text-[#00ffd5] font-bold uppercase tracking-[0.2em] text-xs">
                  Stage {currentStageIndex + 1}
                </span>
                <div className="text-white text-2xl font-black uppercase tracking-widest mt-1">
                  {currentStageName}
                </div>
              </div>
              <div className="text-right">
                <span className="text-[#00ffd5]/60 font-bold uppercase tracking-widest text-[10px]">Day Counter</span>
                <div className="text-[#00ffd5] font-mono text-3xl font-black">
                  {currentDay} <span className="text-white/50 text-lg">/ {totalDays}</span>
                </div>
              </div>
            </div>
            
            <div className="relative pt-2">
              {/* Custom Track Background */}
              <div className="absolute top-1/2 left-0 w-full h-2 bg-slate-800 rounded-full -translate-y-1/2"></div>
              {/* Custom Track Fill */}
              <motion.div 
                className="absolute top-1/2 left-0 h-2 bg-[#00ffd5] rounded-full -translate-y-1/2 shadow-[0_0_15px_rgba(0,255,213,0.5)]"
                animate={{ width: `${progressPercent * 100}%` }}
                transition={{ duration: 0.2 }}
              />
              <input 
                type="range" 
                min="1" 
                max={totalDays} 
                value={currentDay}
                onChange={(e) => setCurrentDay(parseInt(e.target.value))}
                className="relative w-full h-6 appearance-none cursor-pointer bg-transparent z-10 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-[#00ffd5] [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(0,255,213,0.8)]"
              />
            </div>
            
            <div className="relative w-full mt-4 h-4">
              {stages.map((s, i) => {
                const prevDays = stages.slice(0, i).reduce((acc, st) => acc + (st.durationDays || 0), 0);
                const posPercent = (prevDays / totalDays) * 100;
                return (
                  <div 
                    key={i} 
                    className={`absolute text-[10px] md:text-xs font-bold uppercase tracking-widest transition-colors -translate-x-1/2 whitespace-nowrap ${currentStageIndex >= i ? 'text-[#00ffd5]' : 'text-slate-500'}`}
                    style={{ left: `${posPercent}%` }}
                  >
                    <div className={`w-1 h-1 rounded-full mx-auto mb-1 ${currentStageIndex >= i ? 'bg-[#00ffd5] shadow-[0_0_5px_currentColor]' : 'bg-slate-600'}`}></div>
                    {s.stage}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ARCropSimulator;
