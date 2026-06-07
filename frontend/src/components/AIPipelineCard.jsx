import React from 'react';
import { motion } from 'framer-motion';
import { Image as ImageIcon, Cpu, Target, CheckCircle, Leaf, ArrowDown } from 'lucide-react';

const AIPipelineCard = () => {
  const steps = [
    { id: 1, label: 'Scanned Image', icon: ImageIcon, color: 'text-blue-400' },
    { id: 2, label: 'Gemini Vision Analysis', icon: Cpu, color: 'text-purple-400' },
    { id: 3, label: 'Crop Detection', icon: Target, color: 'text-cyan-400' },
    { id: 4, label: 'Suitability Analysis', icon: CheckCircle, color: 'text-emerald-400' },
    { id: 5, label: 'Farmer Recommendations', icon: Leaf, color: 'text-green-400' }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.5 }}
      className="bg-black/60 backdrop-blur-md border border-white/10 rounded-lg p-4 shadow-[0_0_15px_rgba(255,255,255,0.05)] pointer-events-auto w-56"
    >
      <div className="text-[10px] uppercase tracking-widest font-bold text-white/50 mb-4 text-center border-b border-white/10 pb-2">
        AI Processing Pipeline
      </div>
      
      <div className="flex flex-col space-y-1">
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.6 + (index * 0.1) }}
              className="flex items-center space-x-3 bg-white/5 p-2 rounded border border-white/5"
            >
              <step.icon size={14} className={step.color} />
              <span className="text-xs font-semibold text-white/90">{step.label}</span>
            </motion.div>
            
            {index < steps.length - 1 && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.7 + (index * 0.1) }}
                className="flex justify-center py-1"
              >
                <ArrowDown size={12} className="text-white/20" />
              </motion.div>
            )}
          </React.Fragment>
        ))}
      </div>
    </motion.div>
  );
};

export default AIPipelineCard;
