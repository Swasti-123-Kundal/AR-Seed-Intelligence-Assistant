import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, ShieldCheck, Sprout } from 'lucide-react';

const GeminiMetrics = ({ data }) => {
  if (!data) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, x: -50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="bg-black/60 backdrop-blur-md border border-cyan-500/50 rounded-lg p-3 shadow-[0_0_15px_rgba(6,182,212,0.3)] w-64 pointer-events-auto"
    >
      <div className="flex justify-between items-center mb-3 border-b border-cyan-500/30 pb-1">
        <div className="flex items-center text-cyan-400">
          <Cpu size={14} className="mr-1" />
          <span className="text-[10px] uppercase tracking-widest font-bold">Gemini Vision AI</span>
        </div>
        {(() => {
          const c = Number(data.confidence);
          let confClass = 'text-red-400 bg-red-900/50';
          if (c >= 90) confClass = 'text-emerald-400 bg-emerald-900/50 border border-emerald-500/30';
          else if (c >= 70) confClass = 'text-yellow-400 bg-yellow-900/50 border border-yellow-500/30';
          else confClass = 'text-red-400 bg-red-900/50 border border-red-500/30';
          return (
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${confClass}`}>
              {data.confidence}% Match
            </span>
          );
        })()}
      </div>

      <div className="space-y-3">
        <div>
          <div className="text-[10px] text-cyan-300/70 uppercase tracking-widest mb-0.5">Detection Reason</div>
          <div className="text-xs text-white/90 leading-tight border-l-2 border-cyan-500/30 pl-2">
            {data.reason}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="bg-black/40 rounded p-2 border border-white/5">
            <div className="flex items-center text-[10px] text-emerald-400 mb-1 uppercase tracking-widest">
              <ShieldCheck size={10} className="mr-1" /> Quality
            </div>
            <div className="text-xs font-bold text-white truncate" title={data.seedQuality}>
              {data.seedQuality}
            </div>
          </div>

          <div className="bg-black/40 rounded p-2 border border-white/5">
            <div className="flex items-center text-[10px] text-emerald-400 mb-1 uppercase tracking-widest">
              <Sprout size={10} className="mr-1" /> Germinate
            </div>
            <div className="text-xs font-bold text-white">
              {data.germinationProbability}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default GeminiMetrics;
