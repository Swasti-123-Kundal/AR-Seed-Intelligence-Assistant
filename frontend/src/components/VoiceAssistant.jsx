import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Languages, Mic2, Send, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { speakText } from '../utils/speech';

const VoiceAssistant = ({ advice, cropData }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [language, setLanguage] = useState('en');
  const [hindiAvailable, setHindiAvailable] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      const hasHindi = voices.some(v => 
        v.lang.toLowerCase().startsWith('hi') || 
        v.name.toLowerCase().includes('hindi')
      );
      setHindiAvailable(hasHindi);
    };

    loadVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  // Preload initial messages when data changes or language changes
  useEffect(() => {
    if (!advice) return;

    let greetingText, waterText, adviceText;

    if (language === 'en') {
      greetingText = "Hello! I am your AI Agronomist.";
      waterText = cropData?.waterRequirement ? `Water Schedule: Adjust to ${cropData.waterRequirement} levels.` : 'Water Schedule: Standard irrigation.';
      adviceText = advice.english;
    } else {
      greetingText = "नमस्ते! मैं आपका एआई कृषि विशेषज्ञ हूँ।";
      
      // Basic translation for water requirements
      let reqHindi = cropData?.waterRequirement || 'सामान्य';
      if (reqHindi.includes('Low')) reqHindi = 'कम (सूखा सहिष्णु)';
      if (reqHindi.includes('High')) reqHindi = 'उच्च';
      if (reqHindi.includes('Moderate')) reqHindi = 'मध्यम';
      
      waterText = `जल अनुसूची: ${reqHindi} स्तर पर सिंचाई करें।`;
      adviceText = advice.hindi;
    }

    setMessages([
      { id: 1, sender: 'AI', text: greetingText, time: 'Now' },
      { id: 2, sender: 'AI', text: waterText, time: 'Now' },
      { id: 3, sender: 'AI', text: adviceText, time: 'Now' }
    ]);
  }, [advice, cropData, language]);

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'hi' : 'en');
    window.speechSynthesis.cancel();
    setIsPlaying(false);
  };

  const playAdvice = () => {
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    } else {
      let fullTextToSpeak = '';
      
      if (language === 'en') {
        const waterText = cropData?.waterRequirement ? `Water Schedule: Adjust to ${cropData.waterRequirement} levels.` : 'Water Schedule: Standard irrigation.';
        fullTextToSpeak = `Hello! I am your AI Agronomist. ${waterText} ${advice.english}`;
      } else {
        let reqHindi = cropData?.waterRequirement || 'सामान्य';
        if (reqHindi.includes('Low')) reqHindi = 'कम';
        if (reqHindi.includes('High')) reqHindi = 'उच्च';
        if (reqHindi.includes('Moderate')) reqHindi = 'मध्यम';
        const waterTextHindi = `जल अनुसूची: ${reqHindi} स्तर पर सिंचाई करें।`;
        
        fullTextToSpeak = `नमस्ते! मैं आपका एआई कृषि विशेषज्ञ हूँ। ${waterTextHindi} ${advice.hindi}`;
      }

      const langCode = language === 'en' ? 'en-IN' : 'hi-IN';
      
      speakText(fullTextToSpeak, langCode, {
        onStart: () => setIsPlaying(true),
        onEnd: () => setIsPlaying(false),
        onError: () => setIsPlaying(false)
      });
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    
    const newMsg = { id: Date.now(), sender: 'USER', text: inputValue, time: 'Now' };
    setMessages(prev => [...prev, newMsg]);
    setInputValue('');
    
    // Simulate AI response
    setTimeout(() => {
      setMessages(prev => [...prev, { 
        id: Date.now() + 1, 
        sender: 'AI', 
        text: "I am processing your query regarding the latest crop data...", 
        time: 'Now' 
      }]);
    }, 1000);
  };

  if (!advice) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, x: -50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.7 }}
      className="w-full flex flex-col pointer-events-auto h-[400px] md:max-h-[50vh] p-4 md:p-5 border-b border-emerald-900/50"
    >
      <div className="flex justify-between items-center mb-4 border-b border-emerald-500/30 pb-2 flex-shrink-0">
        <div className="flex items-center text-emerald-400">
          <Bot size={18} className="mr-2" />
          <span className="text-xs uppercase tracking-widest font-bold">
            AI Assistant ({language === 'en' ? 'ENG' : 'HIN'})
          </span>
        </div>
        <div className="flex items-center space-x-2">
          {language === 'hi' && (
            <span className={`hidden md:inline-block text-[8px] uppercase tracking-widest font-bold px-1.5 py-0.5 rounded border ${hindiAvailable ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'}`} title={hindiAvailable ? 'Hindi Voice Available' : 'No native Hindi voice found. Using browser default voice.'}>
              {hindiAvailable ? '✅ HI Available' : '⚠ HI Fallback'}
            </span>
          )}
          <button 
            onClick={toggleLanguage}
            className="p-1.5 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/40 rounded transition border border-emerald-500/30"
            title="Toggle Language"
          >
            <Languages size={14} />
          </button>
          <button 
            onClick={playAdvice}
            className={`p-1.5 rounded transition border ${
              isPlaying 
                ? 'bg-emerald-500 text-black border-emerald-500 shadow-[0_0_10px_#10b981]' 
                : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/40'
            }`}
          >
            {isPlaying ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 flex flex-col gap-3 pb-4">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div 
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex flex-col max-w-[85%] ${msg.sender === 'USER' ? 'self-end items-end' : 'self-start items-start'}`}
            >
              <div className="flex items-center mb-1 gap-1.5 px-1">
                {msg.sender === 'AI' && <Bot size={10} className="text-emerald-500" />}
                <span className="text-[9px] text-slate-400 uppercase tracking-widest">{msg.sender}</span>
                <span className="text-[8px] text-slate-500">{msg.time}</span>
              </div>
              <div className={`p-2.5 rounded-2xl text-[11px] md:text-xs leading-relaxed font-medium ${
                msg.sender === 'USER' 
                  ? 'bg-emerald-600 text-white rounded-tr-sm' 
                  : 'bg-emerald-900/30 border border-emerald-500/30 text-emerald-100/90 rounded-tl-sm'
              }`}>
                {msg.text}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <form onSubmit={handleSend} className="mt-auto relative flex-shrink-0 pt-2">
        <div className="absolute left-3 top-[55%] -translate-y-1/2 text-emerald-500">
          <Mic2 size={16} />
        </div>
        <input 
          type="text" 
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Ask about the crop..." 
          className="w-full bg-black/40 border border-emerald-900/50 rounded-full py-2.5 pl-10 pr-10 text-[11px] md:text-xs text-white placeholder:text-emerald-700 focus:outline-none focus:border-emerald-500 transition-colors"
        />
        <button 
          type="submit"
          disabled={!inputValue.trim()}
          className="absolute right-2 top-[55%] -translate-y-1/2 bg-emerald-500 text-black p-1.5 rounded-full hover:bg-emerald-400 disabled:opacity-50 disabled:hover:bg-emerald-500 transition-colors"
        >
          <Send size={14} className="ml-0.5" />
        </button>
      </form>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(16, 185, 129, 0.1);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(16, 185, 129, 0.5);
          border-radius: 4px;
        }
      `}</style>
    </motion.div>
  );
};

export default VoiceAssistant;
