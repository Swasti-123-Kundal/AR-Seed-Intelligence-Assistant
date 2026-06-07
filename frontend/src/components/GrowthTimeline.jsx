import React from 'react';
import { motion } from 'framer-motion';
import { Sprout } from 'lucide-react';

const GrowthTimeline = ({ stages }) => {
  if (!stages || stages.length === 0) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.9 }}
      className="bg-black/40 backdrop-blur-md border border-emerald-500/50 rounded-lg p-3 shadow-[0_0_15px_rgba(16,185,129,0.3)] w-56 pointer-events-auto"
    >
      <div className="flex items-center text-emerald-400 mb-3 border-b border-emerald-500/30 pb-1">
        <Sprout size={14} className="mr-1" />
        <span className="text-[10px] uppercase tracking-widest font-bold">Lifecycle Simulation</span>
      </div>

      <div className="relative pl-3 border-l-2 border-emerald-500/30 space-y-3">
        {stages.map((stage, idx) => {
          return (
            <div key={idx} className="relative">
              {/* Timeline Dot */}
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.3, delay: 1 + (idx * 0.2) }}
                className="absolute -left-[17px] top-1 w-2.5 h-2.5 bg-emerald-900 border-2 border-emerald-400 rounded-full shadow-[0_0_8px_#10b981]"
              />
              
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-bold text-white/90">{stage.stage}</span>
                <span className="text-[10px] text-emerald-300/80 font-bold tracking-wider">{stage.durationDays} DAYS</span>
              </div>
              
              {/* Progress Bar Animation */}
              <div className="w-full bg-black/50 h-1.5 rounded-full overflow-hidden border border-white/5">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 0.8, delay: 1.2 + (idx * 0.2), ease: "easeOut" }}
                  className="h-full bg-emerald-500 shadow-[0_0_5px_#10b981]"
                />
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};

export default GrowthTimeline;
