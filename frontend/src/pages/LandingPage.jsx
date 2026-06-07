import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ScanFace, Leaf, CloudRain, MapPin } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 p-6">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl w-full text-center space-y-8"
      >
        <div className="flex justify-center mb-6">
          <div className="bg-emerald-500 p-4 rounded-full text-white shadow-lg">
            <ScanFace size={64} />
          </div>
        </div>
        
        <h1 className="text-5xl font-extrabold text-emerald-900 tracking-tight">
          AR Seed Intelligence
        </h1>
        
        <p className="text-xl text-emerald-700 max-w-2xl mx-auto">
          Evaluate seed packets instantly using camera scanning, weather intelligence, geolocation, and AI-driven crop suitability analysis.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-12">
          <FeatureCard icon={<Leaf />} title="Crop Suitability" desc="AI rule engine matches crops to your specific region." />
          <FeatureCard icon={<CloudRain />} title="Climate Risks" desc="Real-time weather data highlights potential risks." />
          <FeatureCard icon={<MapPin />} title="Local Intel" desc="Region-specific farming advice in English and Hindi." />
        </div>

        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Link 
            to="/scan" 
            className="inline-flex items-center px-8 py-4 bg-emerald-600 text-white rounded-full font-bold text-lg shadow-xl hover:bg-emerald-700 transition-colors"
          >
            <ScanFace className="mr-2" /> Start Scan
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
};

const FeatureCard = ({ icon, title, desc }) => (
  <div className="bg-white/60 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-emerald-100 flex flex-col items-center text-center">
    <div className="text-emerald-500 mb-4">{React.cloneElement(icon, { size: 32 })}</div>
    <h3 className="font-bold text-emerald-900 mb-2">{title}</h3>
    <p className="text-sm text-emerald-700">{desc}</p>
  </div>
);

export default LandingPage;
