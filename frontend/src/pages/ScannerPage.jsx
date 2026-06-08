import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, ArrowLeft, Cloud, MapPin, Clock, ImagePlus } from 'lucide-react';
import axios from 'axios';
import Tesseract from 'tesseract.js';
import ARDashboard from '../components/ARDashboard';
import { getUserLocation } from '../utils/location';

const ScannerPage = () => {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [scanStatus, setScanStatus] = useState('');
  const [arData, setArData] = useState(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const [weatherData, setWeatherData] = useState(null);
  const [locationError, setLocationError] = useState(false);
  const [geminiEnabled, setGeminiEnabled] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [scanSource, setScanSource] = useState(null);
  const [scanTime, setScanTime] = useState(null);
  const scanCache = useRef({}); // Cache for scan results
  const [geminiError, setGeminiError] = useState(false);

  const STATE_COORDINATES = {
    "Andhra Pradesh": { lat: 15.9129, lon: 79.7400 },
    "Arunachal Pradesh": { lat: 28.2180, lon: 94.7278 },
    "Assam": { lat: 26.2006, lon: 92.9376 },
    "Bihar": { lat: 25.0961, lon: 85.3131 },
    "Chhattisgarh": { lat: 21.2787, lon: 81.8661 },
    "Goa": { lat: 15.2993, lon: 74.1240 },
    "Gujarat": { lat: 22.2587, lon: 71.1924 },
    "Haryana": { lat: 29.0588, lon: 76.0856 },
    "Himachal Pradesh": { lat: 31.1048, lon: 77.1665 },
    "Jharkhand": { lat: 23.6102, lon: 85.2799 },
    "Karnataka": { lat: 15.3173, lon: 75.7139 },
    "Kerala": { lat: 10.8505, lon: 76.2711 },
    "Madhya Pradesh": { lat: 22.9734, lon: 78.6569 },
    "Maharashtra": { lat: 19.7515, lon: 75.7139 },
    "Manipur": { lat: 24.6637, lon: 93.9063 },
    "Meghalaya": { lat: 25.4670, lon: 91.3662 },
    "Mizoram": { lat: 23.1645, lon: 92.9376 },
    "Nagaland": { lat: 26.1584, lon: 94.5624 },
    "Odisha": { lat: 20.9517, lon: 85.0985 },
    "Punjab": { lat: 31.1471, lon: 75.3412 },
    "Rajasthan": { lat: 27.0238, lon: 74.2179 },
    "Sikkim": { lat: 27.5330, lon: 88.5122 },
    "Tamil Nadu": { lat: 11.1271, lon: 78.6569 },
    "Telangana": { lat: 18.1124, lon: 79.0193 },
    "Tripura": { lat: 23.9408, lon: 91.9882 },
    "Uttar Pradesh": { lat: 26.8467, lon: 80.9462 },
    "Uttarakhand": { lat: 30.0668, lon: 79.0193 },
    "West Bengal": { lat: 22.9868, lon: 87.8550 },
    "Jammu": { lat: 32.7266, lon: 74.8570 },
    "Kashmir": { lat: 34.0837, lon: 74.7973 }
  };

  const [availableRegions, setAvailableRegions] = useState(Object.keys(STATE_COORDINATES));

  useEffect(() => {
    startCamera();
    fetchConfig();
    fetchLocationAndWeather();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const fetchConfig = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const res = await axios.get(`${API_URL}/api/config`);
      setGeminiEnabled(res.data.geminiEnabled);
    } catch (err) {
      console.warn("Could not fetch config, defaulting Gemini to false");
    }
  };

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
    }
  };

  const fetchLocationAndWeather = async () => {
    try {
      const { lat, lon } = await getUserLocation();
      
      let detectedRegion = "Unknown Location";
      try {
        // Use free Nominatim API for accurate reverse geocoding from actual GPS
        const nomRes = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
        const address = nomRes.data.address;
        if (address) {
          const city = address.city || address.town || address.village || address.county || '';
          
          // Clean up state names (e.g., split "Jammu and Kashmir")
          let state = address.state || '';
          if (state.includes("Jammu and Kashmir")) {
            state = lat > 33.5 ? "Kashmir" : "Jammu";
          }
          
          if (state && city) {
            detectedRegion = `${state} (${city})`;
          } else if (state || city) {
            detectedRegion = state || city;
          }
        }
      } catch (e) {
        console.warn("Reverse geocoding failed", e);
        detectedRegion = "GPS Location Found";
      }

      const label = `${detectedRegion} (Auto-detected)`;
      
      // Place detected location first in dropdown without duplicates
      setAvailableRegions(prev => {
        const filtered = prev.filter(r => r !== label && !r.includes('Auto-detected'));
        return [label, ...filtered];
      });

      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const weatherRes = await axios.get(`${API_URL}/api/weather`, {
        params: { lat, lon, stateName: detectedRegion }
      });

      setWeatherData({
        ...weatherRes.data,
        region: label,
      });
      setLocationError(false);
    } catch (error) {
      console.warn("Location fetch failed. Defaulting to Punjab.", error);
      setLocationError(true);
      handleRegionChange("Punjab");
    }
  };

  const handleRegionChange = async (newRegion) => {
    const baseRegion = newRegion.replace(' (Auto-detected)', '');
    const coords = STATE_COORDINATES[baseRegion] || STATE_COORDINATES["Punjab"];
    
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const weatherRes = await axios.get(`${API_URL}/api/weather`, {
        params: { lat: coords.lat, lon: coords.lon, stateName: baseRegion }
      });
      
      const newWeather = {
        ...weatherRes.data,
        region: newRegion,
      };
      setWeatherData(newWeather);
      
      // If we already have AR Data, we MUST recalculate it using the new environment data
      if (arData && capturedImage) {
        setScanning(true);
        setScanStatus('Recalculating AI Insights for new region...');
        
        let requestPayload = {
          location: { region: baseRegion },
          weather: {
            temperature: newWeather.temperature,
            humidity: newWeather.humidity,
            rainfall: newWeather.rainfall
          },
          cropName: arData.cropName || 'Wheat',
          image: geminiEnabled ? capturedImage : undefined
        };
        
        try {
          const response = await axios.post(`${API_URL}/api/crop-info`, requestPayload);
          const finalData = { ...response.data, weather: requestPayload.weather };
          
          // Cache bypass trick by appending region to avoid loading old cache
          const cacheKey = capturedImage.substring(0, 100) + baseRegion;
          scanCache.current[cacheKey] = finalData;
          setArData(finalData);
        } catch (err) {
          console.error("Failed to recalculate:", err);
        } finally {
          setScanning(false);
          setScanStatus('');
        }
      }
    } catch (err) {
      console.error("Failed to fetch weather for region", err);
    }
  };

  // Auto-refresh daily
  useEffect(() => {
    const interval = setInterval(() => {
      if (weatherData) {
        handleRegionChange(weatherData.region);
      }
    }, 24 * 60 * 60 * 1000); // 24 hours
    return () => clearInterval(interval);
  }, [weatherData]);

  const handleScan = async () => {
    if (!weatherData) {
      alert("Still syncing environment data from backend. Please wait a few seconds...");
      return;
    }
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imageDataUrl = canvas.toDataURL('image/jpeg');
    setScanSource('Camera');
    await processImage(imageDataUrl);
  };

  const handleFileUpload = (e) => {
    if (!weatherData) {
      alert("Still syncing environment data from backend. Please wait a few seconds...");
      e.target.value = null;
      return;
    }
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onloadend = async () => {
      const imageDataUrl = reader.result;
      setScanSource('Gallery Upload');
      await processImage(imageDataUrl);
    };
    reader.readAsDataURL(file);
    e.target.value = null;
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      alert('Please drop a valid image file (JPG, PNG).');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const imageDataUrl = reader.result;
      setScanSource('Gallery Upload');
      await processImage(imageDataUrl);
    };
    reader.readAsDataURL(file);
  };

  const processImage = async (imageDataUrl) => {
    setScanning(true);
    setScanStatus('Preparing image...');
    
    const saveSearchHistory = async (data) => {
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        await axios.post(`${API_URL}/api/searches`, {
          cropName: data.cropName,
          companyName: 'Unknown',
          analysisData: data
        });
      } catch (err) {
        console.error("Failed to save search history", err);
      }
    };
    
    try {
      setCapturedImage(imageDataUrl); // Freeze frame preview
      setScanTime(new Date().toISOString());

      // Cache key (first 100 chars of base64 to loosely identify same image if clicked twice fast)
      const cacheKey = imageDataUrl.substring(0, 100);
      if (scanCache.current[cacheKey]) {
        setScanStatus('Loading from cache...');
        await new Promise(r => setTimeout(r, 500));
        setArData(scanCache.current[cacheKey]);
        setScanning(false);
        return;
      }

      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      let requestPayload = {
        location: { region: weatherData ? weatherData.region : 'Unknown' },
        weather: weatherData ? {
          temperature: weatherData.temperature,
          humidity: weatherData.humidity,
          rainfall: weatherData.rainfall
        } : { temperature: 28, humidity: 65, rainfall: 0 }
      };

      if (geminiEnabled) {
        setScanStatus('Initializing Gemini Vision...');
        requestPayload.image = imageDataUrl; // Pass full image to backend
        
        // Show "Switching to fallback model" if the request takes more than 4 seconds
        // (which indicates the backend is doing its internal retry loop)
        const overloadTimer = setTimeout(() => {
          setScanStatus('⚠️ Gemini overloaded. Switching to fallback model...');
        }, 4000);

        try {
          // Keep reference to timer to clear it if it finishes fast
          window.overloadTimer = overloadTimer;
        } catch (e) {}
      } else {
        // Fallback to OCR
        setScanStatus('Running OCR Fallback...');
        const { data: { text } } = await Tesseract.recognize(
          imageDataUrl, 'eng',
          { logger: m => {
              if(m.status === 'recognizing text') {
                setScanStatus(`Analyzing text: ${Math.round(m.progress * 100)}%`);
              }
            }
          }
        );
        
        const knownCrops = ['Wheat', 'Rice', 'Cotton', 'Maize', 'Soybean', 'Mustard', 'Barley', 'Chickpea'];
        let detectedCrop = null;
        const lowerText = text.toLowerCase();
        for (let crop of knownCrops) {
          if (lowerText.includes(crop.toLowerCase())) {
            detectedCrop = crop;
            break;
          }
        }
        requestPayload.cropName = detectedCrop || 'Wheat'; // default fallback
      }

      setScanStatus(geminiEnabled ? 'Analyzing Seed Quality...' : 'Fetching AI Insights...');
      
      const response = await axios.post(`${API_URL}/api/crop-info`, requestPayload);
      const finalData = { ...response.data, weather: requestPayload.weather };
      
      scanCache.current[cacheKey] = finalData;
      setArData(finalData);
      saveSearchHistory(finalData);

    } catch (error) {
      if (window.overloadTimer) clearTimeout(window.overloadTimer);
      console.error("Scan analysis failed - FULL ERROR LOG:", error);
      
      if (geminiEnabled) {
        setGeminiError(true);
        setTimeout(() => setGeminiError(false), 8000);
        
        // Wait 5 seconds to let the user see the popup before showing fallback
        await new Promise(resolve => setTimeout(resolve, 5000));
        
        try {
          const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
          let fallbackPayload = {
            location: { region: weatherData ? weatherData.region.replace(' (Auto-detected)', '') : 'Unknown' },
            weather: weatherData ? {
              temperature: weatherData.temperature,
              humidity: weatherData.humidity,
              rainfall: weatherData.rainfall
            } : { temperature: 28, humidity: 65, rainfall: 0 },
            cropName: 'Clusterbean Fallback'
          };
          
          setScanStatus('Loading fallback data...');
          const response = await axios.post(`${API_URL}/api/crop-info`, fallbackPayload);
          const finalData = { ...response.data, weather: fallbackPayload.weather, isFallback: true };
          
          const cacheKey = imageDataUrl.substring(0, 100);
          scanCache.current[cacheKey] = finalData;
          setArData(finalData);
          saveSearchHistory(finalData);
        } catch (fallbackErr) {
          alert(`Analysis and Fallback Failed.`);
          setCapturedImage(null);
        }
      } else {
        const serverMessage = error.response?.data?.message || error.response?.statusText;
        const displayMsg = serverMessage ? `Error: ${serverMessage}` : error.message;
        alert(`Analysis Failed:\n${displayMsg}\n\nCheck browser console for full details.`);
        setCapturedImage(null);
      }
    } finally {
      if (window.overloadTimer) clearTimeout(window.overloadTimer);
      setScanning(false);
      setScanStatus('');
    }
  };

  const resetScan = () => {
    setArData(null);
    setCapturedImage(null);
    setScanSource(null);
    setScanTime(null);
  };

  const formatTime = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div 
      className={`relative w-full bg-black flex flex-col ${arData || scanning ? 'min-h-screen overflow-x-hidden overflow-y-auto' : 'h-screen overflow-hidden'}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Drag Overlay */}
      {isDragging && (
        <div className="absolute inset-0 z-[100] bg-emerald-900/80 backdrop-blur-sm border-8 border-emerald-400 border-dashed flex flex-col items-center justify-center pointer-events-none">
          <ImagePlus size={64} className="text-emerald-300 mb-4 animate-bounce" />
          <h2 className="text-3xl font-bold text-white tracking-widest uppercase">Drop Image Here</h2>
          <p className="text-emerald-200 mt-2">Release to scan with Gemini Vision</p>
        </div>
      )}



      {/* Top Bar */}
      <div className="absolute top-0 left-0 w-full z-40 p-4 flex justify-between items-start pointer-events-none">
        <button 
          onClick={() => navigate('/')}
          className="p-2 bg-black/40 backdrop-blur text-white rounded-full hover:bg-black/60 transition pointer-events-auto"
        >
          <ArrowLeft size={24} />
        </button>

        {/* Real-time Weather HUD */}
        {weatherData && (
          <div className="bg-black/40 backdrop-blur-md border border-emerald-500/30 rounded-lg p-3 text-white shadow-[0_0_15px_rgba(16,185,129,0.2)] pointer-events-auto text-right w-48">
            <div className="flex justify-end items-center text-xs text-emerald-400 mb-1 font-bold tracking-wider uppercase">
              <MapPin size={12} className="mr-1" />
              {weatherData.region}
            </div>
            <div className="text-xl font-bold mb-1">
              {weatherData.temperature}°C, {weatherData.condition}
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs opacity-80 mb-2 border-b border-emerald-500/20 pb-2">
              <div>Hum: {weatherData.humidity}%</div>
              <div>Rain: {weatherData.rainfall}mm</div>
            </div>
            <div className="flex justify-end items-center text-[10px] text-emerald-300/60">
              <Clock size={10} className="mr-1" />
              Updated {formatTime(weatherData.lastUpdated)}
            </div>
          </div>
        )}
      </div>

      {/* Camera View */}
      <div className={`${arData || scanning ? 'fixed inset-0 z-0 pointer-events-none' : 'flex-1 relative'} bg-slate-900`}>
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted 
          className="absolute inset-0 w-full h-full object-cover"
        />
        {capturedImage && (
          <img src={capturedImage} className="absolute inset-0 w-full h-full object-cover z-10" alt="Captured" />
        )}
        <canvas ref={canvasRef} className="hidden" />
        
        {/* AR Target Reticle */}
        {!arData && !scanning && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
            <div className="w-72 h-48 relative border border-white/20 rounded-xl bg-emerald-500/5">
              {/* Corner Accents */}
              <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-500 rounded-tl-xl animate-pulse"></div>
              <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-500 rounded-tr-xl animate-pulse"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-500 rounded-bl-xl animate-pulse"></div>
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-500 rounded-br-xl animate-pulse"></div>
              
              {/* Scanning Line */}
              <div className="absolute top-0 left-0 w-full h-0.5 bg-emerald-400 shadow-[0_0_15px_#34d399] animate-[scan_2s_ease-in-out_infinite]"></div>
              
              <div className="absolute -bottom-8 left-0 w-full text-center text-emerald-400 text-xs font-semibold tracking-widest uppercase">
                Align Packet Here
              </div>
            </div>
          </div>
        )}
      </div>

      {/* AR Overlay */}
      {arData && <ARDashboard data={arData} capturedImage={capturedImage} scanSource={scanSource} scanTime={scanTime} onReset={resetScan} availableRegions={availableRegions} onRegionChange={handleRegionChange} onRefreshWeather={() => handleRegionChange(weatherData.region)} onLoadSearch={(data) => setArData(data)} />}

      {/* Immersive Loading Screen */}
      {scanning && (
        <div className="absolute inset-0 z-[100] bg-black/90 backdrop-blur-lg flex flex-col items-center justify-center pointer-events-auto transition-all">
           
           {!geminiError && (
             <>
               <div className="relative w-32 h-32 flex items-center justify-center mb-6">
                  <div className="absolute inset-0 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin"></div>
                  <div className="absolute inset-2 rounded-full border-4 border-cyan-500/20 border-b-cyan-500 animate-spin-slow"></div>
                  <Cloud size={32} className="text-emerald-400 animate-pulse" />
               </div>
               <h2 className="text-white text-xl font-bold tracking-widest uppercase mb-2">Analyzing Image</h2>
               <p className="text-emerald-400 font-mono">{scanStatus}</p>
             </>
           )}

           {geminiError && (
             <div className="bg-red-900/80 border-2 border-red-500 rounded-2xl p-8 max-w-lg text-center shadow-[0_0_50px_rgba(239,68,68,0.4)] animate-in zoom-in duration-300">
               <div className="text-5xl mb-4">⚠️</div>
               <h2 className="text-white text-2xl font-black tracking-widest uppercase mb-4">Gemini Unavailable</h2>
               <p className="text-red-200 text-sm leading-relaxed mb-6">
                 Gemini unavailable, showing fallback data. Try after some time to get your specific seed information.
               </p>
               <div className="flex justify-center space-x-2">
                 <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                 <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                 <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
               </div>
             </div>
           )}
        </div>
      )}

      {/* Bottom Controls */}
      {!arData && !scanning && (
        <div className="absolute bottom-0 left-0 w-full p-8 flex justify-center items-center space-x-6 z-40 pointer-events-auto bg-gradient-to-t from-black/80 to-transparent">
          {/* Gallery Upload Button */}
          <button 
            onClick={() => fileInputRef.current?.click()}
            className={`w-14 h-14 bg-slate-800 rounded-full flex items-center justify-center border-2 border-white/20 transition-transform shadow-lg ${!weatherData ? 'opacity-50 cursor-wait' : 'active:scale-95'}`}
          >
            <ImagePlus size={24} className="text-white" />
          </button>
          
          <input 
            type="file" 
            ref={fileInputRef} 
            accept="image/jpeg, image/png, image/jpg" 
            className="hidden" 
            onChange={handleFileUpload} 
          />

          {/* Camera Scan Button */}
          <button 
            onClick={handleScan}
            className={`w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center border-4 border-white/20 transition-transform ${!weatherData ? 'opacity-50 cursor-wait shadow-none' : 'active:scale-95 shadow-[0_0_20px_rgba(16,185,129,0.5)]'}`}
          >
            <Camera size={32} className="text-white" />
          </button>
        </div>
      )}
      
      {/* Reset Scan is now handled by ScannedImageCard in ARDashboard */}
    </div>
  );
};

export default ScannerPage;
