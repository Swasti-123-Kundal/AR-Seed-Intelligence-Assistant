import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

const AlternativeCrops = ({ alternatives, onCompare }) => {
  if (!alternatives || alternatives.length === 0) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.8 }}
      className="bg-black/40 backdrop-blur-md border border-cyan-500/50 rounded-lg p-3 shadow-[0_0_15px_rgba(6,182,212,0.3)] w-56 pointer-events-auto"
    >
      <div className="flex items-center text-cyan-400 mb-2 border-b border-cyan-500/30 pb-1">
        <Sparkles size={14} className="mr-1" />
        <span className="text-[10px] uppercase tracking-widest font-bold">AI Alternatives</span>
      </div>
      
      <div className="space-y-2 mt-2">
        {alternatives.map((alt, index) => (
          <div key={index} className="flex flex-col">
            <div className="flex justify-between items-center">
              <span className="text-sm font-bold text-white">{index + 1}. {alt.name}</span>
              <span className={`text-xs font-bold ${alt.score >= 80 ? 'text-emerald-400' : 'text-yellow-400'}`}>
                {alt.score}%
              </span>
            </div>
            <span className="text-[10px] text-cyan-200/70 italic">
              {alt.reason}
            </span>
          </div>
        ))}
      </div>
      
      <button 
        onClick={onCompare}
        className="w-full mt-3 py-1.5 bg-cyan-500/20 hover:bg-cyan-500/40 text-cyan-300 border border-cyan-500/30 rounded text-xs font-bold uppercase tracking-widest transition"
      >
        Compare All
      </button>
    </motion.div>
  );
};

export default AlternativeCrops;
