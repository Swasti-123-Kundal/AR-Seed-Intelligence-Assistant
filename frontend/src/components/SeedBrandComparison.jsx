import React, { useState } from 'react';
import axios from 'axios';
import { Search, Loader2, CheckCircle, TrendingUp, Users, DollarSign, Award } from 'lucide-react';

const SeedBrandComparison = ({ cropName }) => {
  const [companyName, setCompanyName] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [errorAlert, setErrorAlert] = useState(false);

  const handleSearch = async () => {
    if (!companyName.trim() || !cropName) return;
    
    setLoading(true);
    setShowAnalysis(false);
    
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await axios.post(`${API_URL}/api/brands`, {
        companyName,
        cropName
      });
      
      if (response.data.success) {
        if (response.data.isFallback) {
          setErrorAlert(true);
          setTimeout(() => setErrorAlert(false), 5000);
        }
        setData(response.data.data);
      }
    } catch (err) {
      console.error("Brand analysis failed", err);
      setErrorAlert(true);
      setTimeout(() => setErrorAlert(false), 5000);
    } finally {
      setLoading(false);
    }
  };

  // Helper to find the best metrics to highlight
  const getHighlights = (brands) => {
    if (!brands || brands.length === 0) return { bestPrice: '', bestYield: '' };
    
    const bestPrice = [...brands].sort((a, b) => a.price - b.price)[0].brand;
    // Simple naive sort by extracting numbers from yield string (e.g. "1.5 tons/ha")
    const bestYield = [...brands].sort((a, b) => {
      const yieldA = parseFloat(a.yieldPotential.replace(/[^0-9.]/g, '')) || 0;
      const yieldB = parseFloat(b.yieldPotential.replace(/[^0-9.]/g, '')) || 0;
      return yieldB - yieldA;
    })[0].brand;

    return { bestPrice, bestYield };
  };

  const { bestPrice, bestYield } = getHighlights(data);

  return (
    <div className="p-6 md:p-8 relative overflow-hidden bg-black/20 min-h-[250px] flex flex-col justify-center">
      
      {errorAlert && (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-[100] bg-red-900/90 border border-red-500 text-red-100 px-4 py-2 rounded-xl shadow-xl flex items-center justify-between min-w-[300px] animate-in fade-in slide-in-from-top-2">
          <span className="text-[10px] font-bold tracking-wide">⚠️ Gemini unavailable, fallback data shown.</span>
          <button onClick={() => setErrorAlert(false)} className="ml-3 text-red-300 hover:text-white font-bold text-[10px] uppercase underline">Dismiss</button>
        </div>
      )}

      <div className="flex items-center text-[10px] text-blue-400 font-bold uppercase tracking-widest mb-4">
        <Award size={12} className="mr-2" /> Seed Brand Comparison
      </div>

      <div className="flex gap-2 mb-4">
        <div className="relative flex-1">
          <input 
            type="text" 
            placeholder="Enter seed company (e.g. XYZ Seeds)" 
            className="w-full bg-black/40 border border-slate-600 text-sm text-white rounded-lg p-2.5 pl-9 focus:outline-none focus:border-emerald-500 transition-colors"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <Search size={16} className="absolute left-3 top-3 text-slate-400" />
        </div>
        <button 
          onClick={handleSearch}
          disabled={loading || !companyName.trim()}
          className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-lg px-4 py-2 text-sm font-bold transition-colors flex items-center"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : 'Compare'}
        </button>
      </div>

      {data && (
        <div className="mt-4 animate-in fade-in">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300 border-collapse">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="py-2 px-2 text-[10px] text-slate-400 uppercase tracking-widest font-bold">Brand</th>
                  <th className="py-2 px-2 text-[10px] text-slate-400 uppercase tracking-widest font-bold">Price (10kg)</th>
                  <th className="py-2 px-2 text-[10px] text-slate-400 uppercase tracking-widest font-bold">Quality</th>
                  <th className="py-2 px-2 text-[10px] text-slate-400 uppercase tracking-widest font-bold">Yield</th>
                  <th className="py-2 px-2 text-[10px] text-slate-400 uppercase tracking-widest font-bold">Germination</th>
                </tr>
              </thead>
              <tbody>
                {data.map((item, idx) => (
                  <tr key={idx} className="border-b border-slate-700/30 last:border-0 hover:bg-white/5 transition-colors">
                    <td className="py-3 px-2 font-bold text-white">{item.brand}</td>
                    <td className={`py-3 px-2 font-bold ${item.brand === bestPrice ? 'text-emerald-400' : ''}`}>
                      ₹{item.price}
                    </td>
                    <td className="py-3 px-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${item.quality.toLowerCase() === 'premium' ? 'bg-purple-900/40 text-purple-300' : 'bg-slate-800 text-slate-300'}`}>
                        {item.quality}
                      </span>
                    </td>
                    <td className={`py-3 px-2 font-bold ${item.brand === bestYield ? 'text-emerald-400' : ''}`}>
                      {item.yieldPotential}
                    </td>
                    <td className="py-3 px-2">{item.germinationRate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex justify-end">
            <button 
              onClick={() => setShowAnalysis(!showAnalysis)}
              className="text-[10px] bg-blue-900/30 hover:bg-blue-800/50 text-blue-300 px-3 py-1.5 rounded border border-blue-800/50 uppercase tracking-widest font-bold transition-colors"
            >
              {showAnalysis ? 'Hide Analysis' : 'Company Analysis'}
            </button>
          </div>

          {showAnalysis && (
            <div className="mt-4 pt-4 border-t border-slate-700/50 flex flex-col gap-4 animate-in slide-in-from-top-4 fade-in">
              {data.map((item, idx) => (
                <div key={idx} className="bg-black/30 rounded-lg p-3 border border-slate-700/50">
                  <h4 className="text-sm font-bold text-white mb-2">{item.brand} <span className="text-[10px] text-slate-400 font-normal ml-2">Market Insights</span></h4>
                  
                  <div className="flex items-start gap-2 mb-2">
                    <TrendingUp size={14} className="text-blue-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Pricing Trends</div>
                      <p className="text-xs text-slate-300">{item.pricingTrends}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-2">
                    <Users size={14} className="text-purple-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Farmer Reviews</div>
                      <p className="text-xs text-slate-300 italic">"{item.farmerReviews}"</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SeedBrandComparison;
