import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image as ImageIcon, Camera, Upload, Clock, Maximize2, RefreshCw, X, FileDown } from 'lucide-react';

const ScannedImageCard = ({ imageUrl, scanSource, scanTime, onReset }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const formattedTime = scanTime 
    ? new Date(scanTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
    : '';

  return (
    <>
      <motion.div 
        initial={{ opacity: 0, x: -50, y: 50 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-black/40 backdrop-blur-md border border-emerald-500/30 rounded-lg p-2 shadow-[0_0_15px_rgba(16,185,129,0.2)] pointer-events-auto flex flex-col w-48"
      >
        <div className="flex items-center text-emerald-400 mb-2 px-1">
          <ImageIcon size={14} className="mr-1" />
          <span className="text-[10px] uppercase tracking-widest font-bold">Scanned Image</span>
        </div>
        
        <div 
          className="relative w-full h-24 rounded bg-black overflow-hidden border border-white/10 group cursor-pointer mb-2"
          onClick={() => setIsFullscreen(true)}
        >
          <img src={imageUrl} alt="Scanned seed packet" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <Maximize2 size={20} className="text-white drop-shadow-md" />
          </div>
        </div>

        <div className="flex items-center justify-between px-1 mb-2">
          <div className="flex items-center text-[9px] text-white/70 uppercase tracking-wider">
            {scanSource === 'Camera' ? <Camera size={10} className="mr-1" /> : <Upload size={10} className="mr-1" />}
            {scanSource}
          </div>
          <div className="flex items-center text-[9px] text-white/50">
            <Clock size={10} className="mr-1" />
            {formattedTime}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1 mb-1">
          <button 
            onClick={onReset}
            className="flex items-center justify-center py-1.5 bg-emerald-500/20 hover:bg-emerald-500/40 text-emerald-300 text-[10px] uppercase tracking-wider font-bold rounded transition-colors"
          >
            <RefreshCw size={10} className="mr-1" /> Re-analyze
          </button>
          <button 
            onClick={onReset}
            className="flex items-center justify-center py-1.5 bg-white/10 hover:bg-white/20 text-white text-[10px] uppercase tracking-wider font-bold rounded transition-colors"
          >
            New Scan
          </button>
        </div>
        <button 
          onClick={() => window.print()}
          className="flex items-center justify-center w-full py-1.5 bg-blue-500/20 hover:bg-blue-500/40 text-blue-300 text-[10px] uppercase tracking-wider font-bold rounded transition-colors"
        >
          <FileDown size={10} className="mr-1" /> Export Report
        </button>
      </motion.div>

      <AnimatePresence>
        {isFullscreen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur flex flex-col items-center justify-center p-4 pointer-events-auto"
          >
            <div className="absolute top-6 right-6">
              <button 
                onClick={() => setIsFullscreen(false)}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            <img src={imageUrl} className="max-w-full max-h-[80vh] object-contain rounded-lg border border-white/20 shadow-2xl" alt="Full scanned image" />
            <div className="mt-6 flex space-x-4">
              <button 
                onClick={() => { setIsFullscreen(false); onReset(); }}
                className="px-6 py-2 bg-emerald-500 text-white rounded-lg font-bold shadow-[0_0_15px_rgba(16,185,129,0.4)] hover:bg-emerald-400 transition-colors"
              >
                Re-analyze Image
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ScannedImageCard;
