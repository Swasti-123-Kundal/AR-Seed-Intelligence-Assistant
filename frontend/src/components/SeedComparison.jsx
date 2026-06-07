import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, Droplets, Leaf, ShieldAlert, Calendar } from 'lucide-react';

const SeedComparison = ({ isOpen, onClose, baseCrop, alternatives }) => {
  if (!isOpen) return null;

  const allCrops = [
    {
      name: baseCrop.cropName + ' (Scanned)',
      score: baseCrop.suitabilityScore,
      yield: baseCrop.yieldEstimate,
      water: baseCrop.waterRequirement,
      disease: baseCrop.diseaseRisks,
      harvest: baseCrop.harvestTime
    },
    ...alternatives.map(alt => ({
      name: alt.name,
      score: alt.score,
      yield: alt.yieldEstimate,
      water: alt.waterRequirement,
      disease: alt.diseaseRisks,
      harvest: alt.harvestDays
    }))
  ];

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-400';
    if (score >= 50) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getWaterColor = (water) => {
    const w = water.toLowerCase();
    if (w.includes('low')) return 'text-emerald-400';
    if (w.includes('medium')) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm pointer-events-auto"
      >
        <div className="bg-slate-900/90 border border-emerald-500/50 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-[0_0_30px_rgba(16,185,129,0.2)] relative">
          
          <div className="flex justify-between items-center p-4 border-b border-emerald-500/30">
            <h2 className="text-xl font-bold text-emerald-400 tracking-wider uppercase flex items-center">
              <CheckCircle className="mr-2" /> Seed Comparison Analysis
            </h2>
            <button onClick={onClose} className="p-2 bg-black/40 text-emerald-300 hover:text-white rounded-full transition">
              <X size={20} />
            </button>
          </div>

          <div className="overflow-x-auto p-4 custom-scrollbar flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className="p-3 text-emerald-300/60 uppercase text-xs tracking-widest border-b border-emerald-500/20 font-bold sticky left-0 bg-slate-900/95 z-10 w-1/4">Metric</th>
                  {allCrops.map((c, i) => (
                    <th key={i} className="p-3 text-white uppercase text-sm tracking-wider border-b border-emerald-500/20 font-black min-w-[150px]">
                      {c.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="text-sm">
                
                {/* Suitability Score */}
                <tr className="border-b border-emerald-500/10 hover:bg-white/5 transition">
                  <td className="p-3 font-semibold text-emerald-200 sticky left-0 bg-slate-900/95 z-10 flex items-center">
                    <CheckCircle size={14} className="mr-2 opacity-70" /> Score
                  </td>
                  {allCrops.map((c, i) => (
                    <td key={i} className={`p-3 font-bold text-lg ${getScoreColor(c.score)}`}>
                      {c.score}%
                    </td>
                  ))}
                </tr>

                {/* Expected Yield */}
                <tr className="border-b border-emerald-500/10 hover:bg-white/5 transition">
                  <td className="p-3 font-semibold text-emerald-200 sticky left-0 bg-slate-900/95 z-10 flex items-center">
                    <Leaf size={14} className="mr-2 opacity-70" /> Yield
                  </td>
                  {allCrops.map((c, i) => (
                    <td key={i} className="p-3 text-white">{c.yield}</td>
                  ))}
                </tr>

                {/* Water Requirement */}
                <tr className="border-b border-emerald-500/10 hover:bg-white/5 transition">
                  <td className="p-3 font-semibold text-emerald-200 sticky left-0 bg-slate-900/95 z-10 flex items-center">
                    <Droplets size={14} className="mr-2 opacity-70" /> Water
                  </td>
                  {allCrops.map((c, i) => (
                    <td key={i} className={`p-3 font-bold ${getWaterColor(c.water)}`}>{c.water}</td>
                  ))}
                </tr>

                {/* Harvest Days */}
                <tr className="border-b border-emerald-500/10 hover:bg-white/5 transition">
                  <td className="p-3 font-semibold text-emerald-200 sticky left-0 bg-slate-900/95 z-10 flex items-center">
                    <Calendar size={14} className="mr-2 opacity-70" /> Harvest
                  </td>
                  {allCrops.map((c, i) => (
                    <td key={i} className="p-3 text-orange-300 font-bold">{c.harvest} days</td>
                  ))}
                </tr>

                {/* Disease Risks */}
                <tr className="hover:bg-white/5 transition">
                  <td className="p-3 font-semibold text-emerald-200 sticky left-0 bg-slate-900/95 z-10 flex items-start pt-4">
                    <ShieldAlert size={14} className="mr-2 mt-0.5 opacity-70" /> Disease Risk
                  </td>
                  {allCrops.map((c, i) => (
                    <td key={i} className="p-3">
                      <div className="flex flex-wrap gap-1">
                        {c.disease && c.disease.length > 0 ? (
                          c.disease.map((d, j) => (
                            <span key={j} className="bg-red-500/20 text-red-300 border border-red-500/30 text-[10px] px-2 py-0.5 rounded">
                              {d}
                            </span>
                          ))
                        ) : (
                          <span className="text-emerald-400 text-xs">Low Risk</span>
                        )}
                      </div>
                    </td>
                  ))}
                </tr>

              </tbody>
            </table>
          </div>
        </div>
      </motion.div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          height: 6px;
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(16, 185, 129, 0.1);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(16, 185, 129, 0.5);
          border-radius: 4px;
        }
      `}</style>
    </AnimatePresence>
  );
};

export default SeedComparison;
