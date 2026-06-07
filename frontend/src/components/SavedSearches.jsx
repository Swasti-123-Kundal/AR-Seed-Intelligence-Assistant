import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Clock, Loader2, ArrowRight } from 'lucide-react';

const SavedSearches = ({ onLoadSearch }) => {
  const [searches, setSearches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetchSearches();
  }, []);

  const fetchSearches = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await axios.get(`${API_URL}/api/searches`);
      if (response.data.success) {
        setSearches(response.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch saved searches:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="bg-[#182320] border border-emerald-900/50 rounded-2xl p-5 shadow-lg mt-4">
      <div className="flex items-center text-[10px] text-emerald-400 font-bold uppercase tracking-widest mb-4">
        <Clock size={12} className="mr-2" /> Saved Searches
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-24">
          <Loader2 size={20} className="text-emerald-500 animate-spin" />
        </div>
      ) : error ? (
        <div className="text-xs text-red-400 p-2 text-center">Failed to load history</div>
      ) : searches.length === 0 ? (
        <div className="text-xs text-slate-500 p-2 text-center italic">No saved searches yet.</div>
      ) : (
        <div className="max-h-48 overflow-y-auto pr-1 space-y-2 custom-scrollbar">
          {searches.map((search) => {
            const matchIndex = search.analysisData.suitabilityMatch || 0;
            return (
              <div 
                key={search._id || Math.random().toString()} 
                onClick={() => onLoadSearch(search.analysisData)}
                className="bg-black/30 hover:bg-emerald-900/20 border border-slate-700/50 hover:border-emerald-500/50 rounded-lg p-3 cursor-pointer transition-colors group flex items-center justify-between"
              >
                <div>
                  <h4 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                    {search.cropName}
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    {formatDate(search.createdAt)}
                  </p>
                </div>
                
                <div className="flex items-center">
                  <div className={`text-[10px] font-bold px-2 py-0.5 rounded mr-2 ${
                    matchIndex >= 80 ? 'bg-emerald-900/40 text-emerald-400' :
                    matchIndex >= 50 ? 'bg-yellow-900/40 text-yellow-400' :
                    'bg-red-900/40 text-red-400'
                  }`}>
                    {matchIndex}% Match
                  </div>
                  <ArrowRight size={14} className="text-slate-500 group-hover:text-emerald-400 transition-colors" />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SavedSearches;
