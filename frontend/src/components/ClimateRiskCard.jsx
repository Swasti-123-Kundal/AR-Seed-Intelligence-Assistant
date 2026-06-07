import React from 'react';
import { AlertTriangle } from 'lucide-react';

const ClimateRiskCard = ({ risks }) => {
  if (!risks || risks.length === 0) {
    return (
      <div className="bg-emerald-500/20 border border-emerald-500/30 rounded-xl p-4 flex items-center space-x-3 text-emerald-100">
        <AlertTriangle size={20} className="text-emerald-400" />
        <span className="text-sm font-medium">No significant climate risks detected.</span>
      </div>
    );
  }

  return (
    <div className="space-y-2 mt-4">
      <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wider mb-2">Climate Risks</h3>
      {risks.map((risk, index) => {
        let bgColor = 'bg-red-500/20';
        let borderColor = 'border-red-500/30';
        let iconColor = 'text-red-400';
        
        if (risk.severity === 'Medium') {
          bgColor = 'bg-yellow-500/20';
          borderColor = 'border-yellow-500/30';
          iconColor = 'text-yellow-400';
        }

        return (
          <div key={index} className={`${bgColor} border ${borderColor} rounded-xl p-3 flex items-start space-x-3`}>
            <AlertTriangle size={18} className={`${iconColor} mt-0.5 flex-shrink-0`} />
            <div>
              <h4 className={`text-sm font-bold ${iconColor}`}>{risk.type}</h4>
              <p className="text-xs text-white/80 mt-1">{risk.message}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ClimateRiskCard;
