import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ThermometerSun, Droplets, CloudRain, Wind, MapPin, ChevronDown, 
  Camera, CheckCircle, Target, Leaf, Calendar, Zap, Activity, Info
} from 'lucide-react';

import VoiceAssistant from './VoiceAssistant';
import SeedComparison from './SeedComparison';
import ARCropSimulator from './ARCropSimulator';
import SeedBrandComparison from './SeedBrandComparison';
import SavedSearches from './SavedSearches';

const ARDashboard = ({ data, capturedImage, scanSource, scanTime, onReset, availableRegions = [], onRegionChange, onRefreshWeather, onLoadSearch }) => {
  const [showComparison, setShowComparison] = useState(false);
  const [showSimulator, setShowSimulator] = useState(false);
  const [activeTab, setActiveTab] = useState('AI ADVICE');

  if (!data) return null;

  const currentRegion = data.weather?.region || "Punjab (North)";
  const isAutoDetected = currentRegion.includes('Auto-detected');

  return (
    <>
      {/* Dynamic Background Image */}
      {capturedImage && (
        <div 
          className="fixed inset-0 z-0 bg-cover bg-center transition-opacity duration-1000"
          style={{ backgroundImage: `url(${capturedImage})` }}
        >
          {/* Subtle dark gradient overlay so text remains readable */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#111c18]/95 via-black/85 to-[#0f1715]/95 backdrop-blur-[2px]"></div>
        </div>
      )}

      <div className={`relative w-full min-h-screen ${capturedImage ? 'bg-transparent' : 'bg-[#111c18]'} pointer-events-auto p-4 md:p-6 lg:p-8 pt-24 pb-20 flex flex-col lg:grid lg:grid-cols-12 gap-6 overflow-y-auto z-30 font-sans text-white`}>
        
        {/* ======================= LEFT SIDEBAR ======================= */}
        <div className="col-span-12 lg:col-span-3 flex flex-col gap-6">
          
          {/* Environment HUD */}
          <div className="bg-[#182320] border border-emerald-900/50 rounded-2xl p-5 shadow-lg relative">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-[10px] text-blue-400 font-bold uppercase tracking-widest">Environment HUD</h3>
              <div className="flex gap-2">
                {onRefreshWeather && (
                  <button onClick={onRefreshWeather} className="text-[9px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-1 rounded border border-slate-700 uppercase tracking-widest transition-colors cursor-pointer">
                    Update Weather
                  </button>
                )}
                <span className="text-[9px] bg-blue-900/30 text-blue-300 px-2 py-1 rounded border border-blue-800/50 uppercase tracking-widest">Telemetry</span>
              </div>
            </div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-end">
                <span className="text-4xl font-black">{data.weather?.temperature || 36}</span>
                <span className="text-xl text-blue-400 font-bold mb-1 ml-1">°C</span>
              </div>
              <ThermometerSun size={32} className="text-blue-400" />
            </div>
            <div className="grid grid-cols-3 gap-2 border-t border-slate-700/50 pt-4">
              <div className="flex flex-col items-center">
                <span className="text-[9px] text-slate-400 uppercase tracking-widest mb-1">Humidity</span>
                <div className="flex items-center text-sm font-bold text-slate-200">
                  <Droplets size={12} className="text-teal-400 mr-1" /> {data.weather?.humidity || 17}%
                </div>
              </div>
              <div className="flex flex-col items-center border-l border-r border-slate-700/50">
                <span className="text-[9px] text-slate-400 uppercase tracking-widest mb-1">Rainfall</span>
                <div className="flex items-center text-sm font-bold text-slate-200">
                  <CloudRain size={12} className="text-teal-400 mr-1" /> {data.weather?.rainfall || 0}mm
                </div>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[9px] text-slate-400 uppercase tracking-widest mb-1">Wind</span>
                <div className="flex items-center text-sm font-bold text-slate-200">
                  <Wind size={12} className="text-slate-400 mr-1" /> 14km/h
                </div>
              </div>
            </div>
          </div>

          {/* Geolocation Registry */}
          <div className="bg-[#182320] border border-emerald-900/50 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center text-[10px] text-emerald-400 font-bold uppercase tracking-widest mb-4">
              <MapPin size={12} className="mr-2" /> Geolocation Registry
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-slate-300">Select your location</span>
              {isAutoDetected ? (
                <span className="text-[9px] bg-emerald-900/30 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-800/50 uppercase tracking-widest">GPS Active</span>
              ) : (
                <span className="text-[9px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full border border-slate-700 uppercase tracking-widest">Manual</span>
              )}
            </div>
            <div className="relative">
              <select 
                className="w-full bg-black/40 border border-slate-600 text-sm text-white rounded-lg p-2.5 appearance-none focus:outline-none focus:border-emerald-500 transition-colors"
                value={currentRegion}
                onChange={(e) => onRegionChange && onRegionChange(e.target.value)}
              >
                {availableRegions.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
              <ChevronDown size={16} className="absolute right-3 top-3 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* Combined AI & Brand Box Container */}
          <div className="flex-1 flex flex-col gap-0 min-h-0 mt-4 shadow-xl border border-emerald-900/50 rounded-2xl overflow-hidden bg-[#182320]">
            <VoiceAssistant advice={data.farmingAdvice} cropData={data} />
            <SeedBrandComparison cropName={data.cropName || 'Unknown Crop'} />
          </div>

        </div>

        {/* ======================= CENTER COLUMN ======================= */}
        <div className="col-span-12 lg:col-span-6 flex flex-col gap-6">
          
          {/* Header & Pipeline */}
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-black text-cyan-400 uppercase tracking-wide leading-tight">
                AI + AR CROP INTELLIGENCE<br/>PLATFORM
              </h1>
              <p className="text-xs text-slate-400 uppercase tracking-widest mt-1">
                Scan. Analyze. Visualize. Grow.
              </p>
            </div>
            <button onClick={onReset} className="bg-emerald-900/30 border border-emerald-500/50 text-emerald-400 text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded-lg hover:bg-emerald-800/40 transition-colors">
              New<br/>Scan
            </button>
          </div>

          <div className="bg-[#182320] border border-emerald-900/50 rounded-2xl p-5 flex flex-col items-center">
            <h3 className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest mb-4">System Execution Flow Pipeline</h3>
            <div className="flex items-center justify-center w-full max-w-lg gap-4">
              <div className="flex items-center bg-black/40 border border-slate-700 rounded-xl px-4 py-2 flex-1">
                <Camera size={20} className="text-blue-400 mr-3" />
                <div className="flex flex-col">
                  <span className="text-[8px] text-slate-500 uppercase font-bold tracking-widest">01</span>
                  <span className="text-xs font-bold uppercase">Scan</span>
                </div>
              </div>
              <div className="h-[1px] w-8 bg-slate-700 relative"><div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 border-t border-r border-slate-500 rotate-45"></div></div>
              
              <div className="flex items-center bg-black/60 border border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.2)] rounded-xl px-4 py-2 flex-1">
                <Target size={20} className="text-purple-400 mr-3" />
                <div className="flex flex-col">
                  <span className="text-[8px] text-purple-400 uppercase font-bold tracking-widest">02</span>
                  <span className="text-xs font-bold uppercase text-purple-100">Vision AI</span>
                </div>
              </div>
              <div className="h-[1px] w-8 bg-emerald-900 relative"><div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 border-t border-r border-emerald-500 rotate-45"></div></div>

              <div className="flex items-center bg-emerald-900/20 border border-emerald-500/30 rounded-xl px-4 py-2 flex-1">
                <Activity size={20} className="text-emerald-400 mr-3" />
                <div className="flex flex-col">
                  <span className="text-[8px] text-emerald-500 uppercase font-bold tracking-widest">03</span>
                  <span className="text-xs font-bold uppercase text-emerald-100">Crop Scan</span>
                </div>
              </div>
            </div>
          </div>

          {/* Crop Detected Card */}
          <div className="bg-gradient-to-br from-[#1c2a25] to-[#131d1a] border border-slate-700/50 rounded-2xl p-6 shadow-xl flex gap-6 items-center">
            {/* Hologram Icon */}
            <div className="w-24 h-24 rounded-2xl bg-black/50 border border-emerald-500/30 relative flex flex-col items-center justify-center shadow-[inset_0_0_20px_rgba(16,185,129,0.1)]">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.2)_0%,transparent_70%)]"></div>
              <Leaf size={32} className="text-emerald-400 z-10" />
              <div className="absolute bottom-2 text-[6px] text-emerald-500 font-mono tracking-widest flex items-center">
                <Zap size={6} className="mr-1" /> HOLO PROJ
              </div>
            </div>

            <div className="flex-1">
              <div className="flex gap-2 mb-2">
                <span className="bg-teal-900/50 text-teal-300 text-[9px] px-2 py-0.5 rounded font-bold uppercase tracking-widest border border-teal-700/50">99% Match</span>
                <span className="bg-emerald-900/50 text-emerald-300 text-[9px] px-2 py-0.5 rounded font-bold uppercase tracking-widest border border-emerald-700/50">Quality: High</span>
              </div>
              <h2 className="text-4xl font-black text-white uppercase tracking-wider mb-2 flex items-center">
                {data.cropName}
                {data.isFallback && (
                  <span className="ml-3 text-[10px] bg-red-900/80 text-red-200 px-2 py-1 rounded font-bold tracking-widest border border-red-500/50">FALLBACK</span>
                )}
              </h2>
              <p className="text-sm text-slate-300 italic mb-4">
                {data.isFallback 
                  ? `"Cannot update info: Gemini API quota exhausted. Showing mock data for ${data.cropName}."`
                  : `"The seed packet clearly states '${data.cropName}' and displays an image of ${data.cropName.toLowerCase()}."`
                }
              </p>
              
              <div className="grid grid-cols-3 gap-4 border-t border-slate-700/50 pt-4">
                <div>
                  <div className="text-[8px] text-slate-400 uppercase tracking-widest mb-1 font-bold">Estimated Yield</div>
                  <div className="text-sm font-bold text-white">{data.isFallback ? 'Mock Yield' : data.yieldEstimate}</div>
                </div>
                <div>
                  <div className="text-[8px] text-slate-400 uppercase tracking-widest mb-1 font-bold">Water Req</div>
                  <div className="text-sm font-bold text-white">{data.isFallback ? 'Mock Levels' : data.waterRequirement}</div>
                </div>
                <div>
                  <div className="text-[8px] text-slate-400 uppercase tracking-widest mb-1 font-bold">Germination Rate</div>
                  <div className="text-sm font-bold text-emerald-400">{data.isFallback ? 'Mock %' : '90%'}</div>
                </div>
              </div>
            </div>
          </div>

          {/* AR CROP GROWTH SIMULATOR Panel */}
          <div className="bg-gradient-to-b from-[#162a2a] to-[#111c18] border border-cyan-900/50 rounded-2xl p-8 text-center shadow-[0_10px_30px_rgba(6,182,212,0.1)] relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-cyan-500/10 blur-3xl rounded-full"></div>
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-emerald-500/10 blur-3xl rounded-full"></div>
            
            <div className="w-12 h-12 rounded-full border border-cyan-500/30 bg-cyan-900/20 flex items-center justify-center mx-auto mb-4">
              <Zap size={20} className="text-cyan-400" />
            </div>
            
            <h2 className="text-3xl font-black text-cyan-400 uppercase tracking-widest mb-3">AR Crop Growth Simulator</h2>
            <p className="text-sm text-cyan-100/70 max-w-md mx-auto mb-8">
              Experience your scanned crop's complete growth journey dynamically mapped over your live camera environment. Drag the slider to visualize Germination through Harvest!
            </p>

            {/* Launch Button */}
            <button 
              onClick={() => setShowSimulator(true)}
              className="relative group bg-gradient-to-r from-cyan-500 to-teal-400 text-black font-black uppercase tracking-widest px-8 py-3 rounded-full overflow-hidden transition-all hover:scale-105 hover:shadow-[0_0_25px_rgba(6,182,212,0.5)] flex items-center mx-auto"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform"></div>
              <Target size={18} className="mr-2" /> LAUNCH AR EXPERIENCE
            </button>
          </div>

          {/* Saved Searches Panel */}
          <SavedSearches onLoadSearch={onLoadSearch} />

          {/* Growth Journey Stages Preview */}
          <div className="bg-[#182320] border border-slate-700/50 rounded-2xl p-5 mt-auto">
            <h3 className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest mb-4">Growth Journey Stages Preview</h3>
            <div className="relative flex justify-between items-center px-4">
              <div className="absolute top-1/2 left-8 right-8 h-0.5 bg-slate-700 -translate-y-1/2 z-0"></div>
              
              {[
                { name: 'Seed', day: 'Day 0', icon: Target },
                { name: 'Germinate', day: 'Day 1-10', icon: Target },
                { name: 'Vegetative', day: 'Day 11-45', icon: Target },
                { name: 'Flowering', day: 'Day 46-70', icon: Target },
                { name: 'Harvest', day: 'Day 71-100+', icon: Target },
              ].map((stage, i) => (
                <div key={stage.name} className="relative z-10 flex flex-col items-center group">
                  <div className={`w-8 h-8 rounded-full border-2 bg-[#182320] flex items-center justify-center mb-2 transition-colors ${i === 0 ? 'border-amber-500 text-amber-500' : 'border-slate-600 text-slate-500'}`}>
                    <stage.icon size={12} />
                  </div>
                  <span className={`text-[9px] uppercase font-bold tracking-widest ${i === 0 ? 'text-white' : 'text-slate-400'}`}>{stage.name}</span>
                  <span className="text-[8px] text-slate-500 uppercase font-mono">{stage.day}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* ======================= RIGHT SIDEBAR ======================= */}
        <div className="col-span-12 lg:col-span-3 flex flex-col gap-4 lg:pt-24">
          
          {/* Suitability Index */}
          <div className="bg-[#182320] border border-slate-700/50 rounded-2xl p-4 shadow-lg">
            <h3 className="text-[10px] text-teal-400 font-bold uppercase tracking-widest mb-3 flex items-center">
              <CheckCircle size={12} className="mr-2" /> Suitability Index
            </h3>
            
            <div className="flex justify-center mb-4">
              <div className="relative w-24 h-24 flex items-center justify-center">
                <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                  <circle cx="48" cy="48" r="40" className="stroke-slate-800" strokeWidth="6" fill="none" />
                  <circle 
                    cx="48" cy="48" r="40" 
                    className="stroke-teal-500" 
                    strokeWidth="6" 
                    fill="none" 
                    strokeDasharray="251.2" 
                    strokeDashoffset={251.2 - (251.2 * (data.suitabilityScore || 35)) / 100}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="text-center mt-1">
                  <span className="text-2xl font-black text-white">{data.suitabilityScore || 35}%</span>
                  <div className="text-[8px] text-teal-400 uppercase tracking-widest font-bold -mt-1">Match</div>
                </div>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center pb-2 border-b border-slate-700/50">
                <span className="text-slate-300 text-xs">Base Viability</span>
                <span className="text-emerald-400 font-bold">+50</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-slate-700/50">
                <span className="text-slate-300 text-xs">Suboptimal Temperature</span>
                <span className="text-emerald-400 font-bold">+5</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-slate-700/50">
                <span className="text-slate-300 text-xs">Irrigation Required</span>
                <span className="text-red-400 font-bold">-5</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-300 text-xs">Suboptimal Region</span>
                <span className="text-red-400 font-bold">-15</span>
              </div>
            </div>
          </div>

          {/* AI Advice Tabs */}
          <div className="bg-[#182320] border border-slate-700/50 rounded-2xl shadow-lg flex flex-col flex-1">
            <div className="flex border-b border-slate-700/50">
              <button 
                className={`flex-1 py-3 text-[9px] uppercase tracking-widest font-bold transition-colors ${activeTab === 'AI ADVICE' ? 'text-emerald-400 border-b-2 border-emerald-400' : 'text-slate-500 hover:text-slate-300'}`}
                onClick={() => setActiveTab('AI ADVICE')}
              >
                AI Advice
              </button>
              <button 
                className={`flex-1 py-3 text-[9px] uppercase tracking-widest font-bold transition-colors ${activeTab === 'ALTERNATIVES' ? 'text-emerald-400 border-b-2 border-emerald-400' : 'text-slate-500 hover:text-slate-300'}`}
                onClick={() => setActiveTab('ALTERNATIVES')}
              >
                Alternatives
              </button>
            </div>

            <div className="p-3 flex-1 space-y-3 overflow-y-auto max-h-[17rem] custom-scrollbar">
              {activeTab === 'AI ADVICE' && (
                <>
                  <div className="flex gap-2">
                    <div className="mt-1"><Droplets size={14} className="text-blue-400" /></div>
                    <div>
                      <h4 className="text-[9px] text-blue-300 uppercase tracking-widest font-bold mb-0.5">Water Schedule</h4>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Irrigate once at crown root initiation. Adjust to {data.waterRequirement} levels.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <div className="mt-1"><Leaf size={14} className="text-amber-400" /></div>
                    <div>
                      <h4 className="text-[9px] text-amber-300 uppercase tracking-widest font-bold mb-0.5">Fertilizer Schedule</h4>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Apply NPK ratio based on soil compatibility. Micro-dosage on vegetative stage.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <div className="mt-1"><ThermometerSun size={14} className="text-purple-400" /></div>
                    <div>
                      <h4 className="text-[9px] text-purple-300 uppercase tracking-widest font-bold mb-0.5">Climate Adaptability</h4>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Ideal range: Optimal.
                      </p>
                    </div>
                  </div>

                  <button 
                    onClick={() => setShowComparison(true)}
                    className="w-full mt-2 py-2 bg-emerald-900/20 border border-emerald-500/50 text-emerald-400 text-[9px] font-bold uppercase tracking-widest rounded-lg hover:bg-emerald-800/40 transition-colors flex justify-center items-center"
                  >
                    <Target size={12} className="mr-2" /> Compare Crops Side-By-Side
                  </button>
                </>
              )}

              {activeTab === 'ALTERNATIVES' && (
                <div className="flex flex-col gap-2">
                  {data.alternativeCrops && data.alternativeCrops.length > 0 ? (
                    data.alternativeCrops.map((alt, idx) => (
                      <div key={idx} className="bg-black/30 border border-slate-700/50 rounded-lg p-2">
                        <div className="flex justify-between items-center mb-0.5">
                          <h4 className="text-xs font-bold text-white uppercase">{alt.name}</h4>
                          <span className="text-[10px] text-emerald-400 font-bold">{alt.matchScore}% Match</span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-relaxed">
                          {alt.reason}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-slate-500 italic text-center py-4 border border-dashed border-slate-700/50 rounded-lg bg-black/20">
                      No alternatives found.
                    </div>
                  )}
                  
                  <button 
                    onClick={() => setShowComparison(true)}
                    className="w-full mt-1 py-2 bg-emerald-900/20 border border-emerald-500/50 text-emerald-400 text-[9px] font-bold uppercase tracking-widest rounded-lg hover:bg-emerald-800/40 transition-colors flex justify-center items-center"
                  >
                    <Target size={12} className="mr-2" /> Compare Side-By-Side
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Premium AI Insights */}
          <div className="bg-[#182320] border border-slate-700/50 rounded-2xl p-5 shadow-lg">
            <h3 className="text-[10px] text-orange-400 font-bold uppercase tracking-widest mb-4 flex items-center">
              <Zap size={12} className="mr-2" /> Premium AI Insights
            </h3>
            
            <div className="space-y-3">
              <div className="bg-[#1c2a25] border border-emerald-900/50 p-3 rounded-lg">
                <h4 className="text-xs text-emerald-400 font-bold mb-1">Regional Yield Boost</h4>
                <p className="text-[11px] text-slate-300">
                  Expected harvest capacity can increase up to <span className="text-emerald-400 font-bold">15%</span> with localized drip-fertigation schedules.
                </p>
              </div>
              <div className="bg-[#1c212a] border border-blue-900/50 p-3 rounded-lg">
                <h4 className="text-xs text-blue-400 font-bold mb-1">Climate Match Alert</h4>
                <p className="text-[11px] text-slate-300">
                  Current humidity levels favor accelerated vegetative growth. Keep spacing wide.
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>

      <SeedComparison
        isOpen={showComparison}
        onClose={() => setShowComparison(false)}
        baseCrop={data}
        alternatives={data.alternativeCrops || []}
      />

      <ARCropSimulator
        isOpen={showSimulator}
        onClose={() => setShowSimulator(false)}
        data={data}
        weather={data.weather}
      />
    </>
  );
};

export default ARDashboard;
