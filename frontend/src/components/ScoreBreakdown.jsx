import React from 'react';
import { motion } from 'framer-motion';
import { Target, TrendingUp, TrendingDown } from 'lucide-react';

const ScoreBreakdown = ({ score, breakdown }) => {
  if (!breakdown || breakdown.length === 0) return null;

  return (
    <div className="bg-black/40 backdrop-blur-md border border-emerald-500/50 rounded-lg p-3 shadow-[0_0_15px_rgba(16,185,129,0.3)] w-56 pointer-events-auto">
      <div className="flex items-center text-emerald-400 mb-2 border-b border-emerald-500/30 pb-1">
        <Target size={14} className="mr-1" />
        <span className="text-[10px] uppercase tracking-widest font-bold">Suitability: {score}/100</span>
      </div>
      <div className="space-y-1.5 mt-2">
        {breakdown.map((item, index) => {
          const isPositive = item.impact > 0;
          return (
            <div key={index} className="flex justify-between items-center text-xs">
              <span className="text-white/80">{item.factor}</span>
              <div className={`flex items-center font-bold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                {isPositive ? '+' : ''}{item.impact}
                {isPositive ? <TrendingUp size={12} className="ml-1" /> : <TrendingDown size={12} className="ml-1" />}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ScoreBreakdown;
