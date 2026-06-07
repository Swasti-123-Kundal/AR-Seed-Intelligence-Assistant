import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import { ArrowLeft, ScanLine } from 'lucide-react';
import { ProceduralCrop3D, ParticleSystem } from './ProceduralCrop3D';
import { TopLeftPanel, LeftFloatingCards, RightFloatingCards } from './HolographicCards';
import TimelineHUD from './TimelineHUD';
import WeatherControlHUD from './WeatherControlHUD';
import './ARDashboard3D.css';

const ARScene = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const cropData = location.state?.cropData;

  const [activeEvent, setActiveEvent] = useState(null);
  const [currentStage, setCurrentStage] = useState(0);
  const [cameraActive, setCameraActive] = useState(false);
  
  const videoRef = useRef(null);

  // Initialize WebRTC Camera
  useEffect(() => {
    let stream = null;
    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setCameraActive(true);
        }
      } catch (err) {
        console.error("Camera access denied or failed", err);
      }
    };
    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Automated Growth Loop
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentStage(prev => {
        if (prev >= 4) return 0; // Loop back to Germination
        return prev + 1;
      });
    }, 4000); // 4 seconds per stage, 20 seconds total loop
    
    return () => clearInterval(timer);
  }, []);

  const handleBack = () => {
    navigate('/scan');
  };

  if (!cropData) {
    return (
      <div className="min-h-screen bg-[#0d1117] flex flex-col items-center justify-center p-6 text-white text-center hud-font-mono">
        <ScanLine size={48} className="text-[#00ffd5] mb-4 animate-pulse" />
        <h2 className="text-2xl font-bold mb-2">No Target Data Found</h2>
        <p className="text-slate-400 mb-6">Initialize a scan sequence first.</p>
        <button onClick={handleBack} className="bg-[#00ffd5] text-black px-6 py-2 font-bold hover:bg-[#00b8ff] transition">
          ABORT
        </button>
      </div>
    );
  }

  // Calculate days for procedural scaling
  const stages = [
    { label: 'Germination', days: 15 },
    { label: 'Vegetative', days: 30 },
    { label: 'Flowering', days: 15 },
    { label: 'Fruiting', days: 20 },
    { label: 'Harvest', days: 10 }
  ];
  const currentDays = stages.slice(0, currentStage + 1).reduce((acc, s) => acc + s.days, 0);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#0d1117] hud-font-mono select-none">
      
      {/* 1. Camera Background Layer */}
      <video 
        ref={videoRef}
        autoPlay 
        playsInline 
        muted 
        className={`hud-camera-bg transition-opacity duration-1000 ${cameraActive ? 'opacity-100' : 'opacity-0'}`}
      />
      
      {/* 2. Global Sci-Fi Overlays */}
      <div className="hud-grid-overlay"></div>
      
      {/* Central Scanning Ring */}
      <div className="hud-scanning-ring"></div>

      {/* Abort Button */}
      <button 
        onClick={handleBack}
        className="absolute top-8 right-8 z-[200] bg-black/40 backdrop-blur border border-[#00ffd5]/50 text-[#00ffd5] px-4 py-2 rounded-sm hover:bg-[#00ffd5]/20 hover:text-white transition-all hud-glitch flex items-center gap-2 pointer-events-auto"
      >
        <ArrowLeft size={16} />
        <span className="text-[10px] tracking-widest uppercase">System Override</span>
      </button>

      {/* 3. React Three Fiber Canvas (Center Model) */}
      <div className="absolute inset-0 z-[40] pointer-events-auto flex items-center justify-center">
        <div className="w-[80vh] h-[80vh] flex items-center justify-center">
          <Canvas camera={{ position: [0, 1, 6], fov: 45 }}>
            <ambientLight intensity={0.5} />
            <directionalLight position={[5, 5, 5]} intensity={2} color="#ffffff" />
            <pointLight position={[0, -2, 0]} intensity={3} color="#00ffd5" />
            
            <OrbitControls 
              enableZoom={false} 
              enablePan={false} 
              autoRotate
              autoRotateSpeed={1}
            />
            
            <Environment preset="city" />

            <ProceduralCrop3D stage={currentStage} currentDays={currentDays} activeEvent={activeEvent} />
            <ParticleSystem activeEvent={activeEvent} />
          </Canvas>
        </div>
      </div>

      {/* 4. 2D HUD Overlays (Strict Minimal Layout) */}
      <TopLeftPanel cropName={cropData.cropName} />
      
      <LeftFloatingCards data={cropData} />
      <RightFloatingCards data={cropData} />
      
      <TimelineHUD currentStage={currentStage} setStage={setCurrentStage} />
      <WeatherControlHUD activeEvent={activeEvent} onTriggerEvent={setActiveEvent} />

      {/* Alert Overlay (Center screen floating warning when active event triggers) */}
      {activeEvent && (
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 z-[200] pointer-events-none">
          <div className={`px-8 py-4 rounded-md border-2 bg-black/60 backdrop-blur-md animate-pulse shadow-[0_0_40px_currentColor] text-xl font-black uppercase tracking-widest hud-font-display 
            ${activeEvent === 'humidity' ? 'border-blue-500 text-blue-500' : 
              activeEvent === 'heat' ? 'border-orange-500 text-orange-500' : 
              activeEvent === 'freeze' ? 'border-cyan-300 text-cyan-300' : 
              activeEvent === 'disease' ? 'border-purple-500 text-purple-500' : 
              'border-yellow-500 text-yellow-500'}`}>
            {activeEvent === 'drought' && '⚠️ DROUGHT STRESS DETECTED'}
            {activeEvent === 'heat' && '⚠️ HEAT STRESS WARNING'}
            {activeEvent === 'humidity' && '⚠️ HIGH MOISTURE DETECTED'}
            {activeEvent === 'freeze' && '⚠️ FREEZING TEMPS DETECTED'}
            {activeEvent === 'disease' && '⚠️ PATHOGEN OUTBREAK RISK'}
          </div>
        </div>
      )}

    </div>
  );
};

export default ARScene;
