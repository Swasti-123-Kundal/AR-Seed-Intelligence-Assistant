import React from 'react';
import { motion } from 'framer-motion';

const SuitabilityIndicator = ({ score }) => {
  let color = 'bg-red-500';
  let text = 'text-red-500';
  if (score >= 80) {
    color = 'bg-emerald-500';
    text = 'text-emerald-500';
  } else if (score >= 50) {
    color = 'bg-yellow-500';
    text = 'text-yellow-500';
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-24 h-24">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
          <path
            className="text-gray-200"
            d="M18 2.0845
              a 15.9155 15.9155 0 0 1 0 31.831
              a 15.9155 15.9155 0 0 1 0 -31.831"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeDasharray="100, 100"
          />
          <motion.path
            className={text}
            d="M18 2.0845
              a 15.9155 15.9155 0 0 1 0 31.831
              a 15.9155 15.9155 0 0 1 0 -31.831"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            initial={{ strokeDasharray: "0, 100" }}
            animate={{ strokeDasharray: `${score}, 100` }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-white">{score}</span>
        </div>
      </div>
      <span className="text-xs font-semibold text-white/80 mt-2 uppercase tracking-wide">Suitability</span>
    </div>
  );
};

export default SuitabilityIndicator;
