import React from 'react';
import { motion } from 'framer-motion';
import { Target } from 'lucide-react';

const DetectionConfidence = ({ cropName, confidence, reason }) => {
  if (confidence == null) return null;

  const numConf = Number(confidence);

  let colorClass = 'text-red-500';
  let strokeClass = 'stroke-red-500';
  let bgClass = 'bg-red-900/40 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.3)]';
  let status = 'Low Confidence';

  if (numConf >= 90) {
    colorClass = 'text-emerald-400';
    strokeClass = 'stroke-emerald-400';
    bgClass = 'bg-emerald-900/40 border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.3)]';
    status = 'Very High Confidence';
  } else if (numConf >= 70) {
    colorClass = 'text-yellow-400';
    strokeClass = 'stroke-yellow-400';
    bgClass = 'bg-yellow-900/40 border-yellow-500/50 shadow-[0_0_15px_rgba(234,179,8,0.3)]';
    status = 'Moderate Confidence';
  }

  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (numConf / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, x: -50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className={`backdrop-blur-md border rounded-lg p-3 w-64 pointer-events-auto flex items-center space-x-4 ${bgClass}`}
    >
      <div className="relative w-16 h-16 flex items-center justify-center flex-shrink-0">
        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 64 64">
          <circle
            cx="32" cy="32" r={radius}
            fill="none"
            strokeWidth="4"
            className="stroke-white/10"
          />
          <motion.circle
            cx="32" cy="32" r={radius}
            fill="none"
            strokeWidth="4"
            strokeLinecap="round"
            className={`${strokeClass} drop-shadow-[0_0_5px_currentColor]`}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
          />
        </svg>
        <div className={`text-sm font-bold ${colorClass}`}>{numConf}%</div>
      </div>

      <div className="flex flex-col">
        <div className="flex items-center text-white/70 mb-0.5">
          <Target size={12} className="mr-1" />
          <span className="text-[9px] uppercase tracking-widest font-bold">Crop Detected</span>
        </div>
        <h3 className="text-xl font-black text-white leading-tight uppercase tracking-wider truncate" title={cropName}>{cropName}</h3>
        <div className={`text-[9px] mt-1 uppercase tracking-widest font-bold ${colorClass}`}>
          {status}
        </div>
        {reason && (
          <div className="text-[10px] text-emerald-100/70 leading-tight mt-2 italic border-t border-white/10 pt-1 w-40">
            "{reason}"
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default DetectionConfidence;
