window.currentUtterance = null; // Prevent Chrome garbage collection bug

export const speakText = (text, lang = 'en-IN', callbacks = {}) => {
  const { onStart, onEnd, onError } = callbacks;
  if (!window.speechSynthesis) {
    console.error('Speech Synthesis API not supported');
    if (onError) onError('API not supported');
    return;
  }

  // Clean text: remove emojis and weird characters that break TTS
  let cleanText = text.replace(/[\u{1F600}-\u{1F64F}]/gu, '');
  cleanText = cleanText.replace(/[\u{1F300}-\u{1F5FF}]/gu, '');
  cleanText = cleanText.replace(/[\u{1F680}-\u{1F6FF}]/gu, '');
  if (window.currentUtterance && window.currentUtterance.isFallback) {
    window.currentUtterance.isCancelled = true;
    window.currentUtterance = null;
  }

  if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
    window.speechSynthesis.cancel();
  }

  // Chrome TTS race condition fix: wait a tiny bit after cancel
  setTimeout(() => {
    const utterance = new SpeechSynthesisUtterance(cleanText);
    window.currentUtterance = utterance; 
    
    utterance.lang = lang;
    utterance.volume = 1;
    utterance.rate = 1;
    utterance.pitch = 1;
    
    const voices = window.speechSynthesis.getVoices();
    // Prioritize Google voices as they are usually better and less buggy
    let targetVoice = voices.find(voice => voice.lang === lang && voice.name.includes('Google')) ||
                      voices.find(voice => voice.lang === lang) || 
                      voices.find(voice => voice.lang.toLowerCase().startsWith(lang.split('-')[0].toLowerCase()));
    
    if (targetVoice) {
      utterance.voice = targetVoice;
      console.log(`Selected Voice: ${targetVoice.name} (${targetVoice.lang})`);
    } else {
      console.log(`Selected Voice: Default browser voice`);
    }

    utterance.onstart = () => {
      console.log('Speech Started');
      if (onStart) onStart();
    };
    
    utterance.onend = () => {
      console.log('Speech Ended');
      if (onEnd) onEnd();
      window.currentUtterance = null;
    };
    
    utterance.onerror = (e) => {
      console.error('Speech Error:', e);
      if (onError) onError(e);
      window.currentUtterance = null;
    };

    // Force Google Translate TTS API for Hindi!
    // Native browser Hindi voices (especially on Windows/Edge) are highly unreliable,
    // often failing silently or getting stuck buffering.
    if (lang.startsWith('hi')) {
      console.log("Using Google TTS for Hindi...");
      
      const chunks = cleanText.split(/(?<=[।|!|?|.])/g).filter(c => c.trim().length > 0);
      let currentIndex = 0;
      let currentAudio = null;

      const playNextChunk = () => {
        if (!window.currentUtterance || window.currentUtterance.isCancelled) {
          if (currentAudio) {
            currentAudio.pause();
            currentAudio.src = '';
          }
          return;
        }

        if (currentIndex >= chunks.length) {
          if (onEnd) onEnd();
          window.currentUtterance = null;
          return;
        }

        const chunk = chunks[currentIndex];
        const url = `https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=hi&q=${encodeURIComponent(chunk.trim())}`;
        
        currentAudio = new Audio(url);
        currentAudio.onended = () => {
          currentIndex++;
          playNextChunk();
        };
        currentAudio.onerror = (e) => {
          console.error("Audio playback error", e);
          currentIndex++;
          playNextChunk();
        };

        const playPromise = currentAudio.play();
        if (playPromise !== undefined) {
          playPromise.catch(error => {
            console.error("Autoplay prevented:", error);
            // Skip this chunk if autoplay prevented
            currentIndex++;
            playNextChunk();
          });
        }
      };

      window.currentUtterance = { 
        isFallback: true, 
        isCancelled: false 
      };
      
      if (onStart) onStart();
      playNextChunk(); // Start playback synchronously
      return;
    }

    window.speechSynthesis.speak(utterance);
    
    // UI Sync Fallback
    setTimeout(() => {
       if (onStart) onStart();
       setTimeout(() => {
           if (onEnd) onEnd();
       }, Math.max(10000, cleanText.length * 100)); // Dynamic fallback duration based on length
    }, 500);
  }, 50);
};
