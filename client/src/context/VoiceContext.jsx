import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';

const VoiceContext = createContext();

// ── Clean text for natural TTS ─────────────────────────────────────────────────
function cleanForSpeech(text = '') {
  return text
    .replace(/```[\s\S]*?```/g, 'code block omitted')
    .replace(/[*_`#>~|]/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[•→✅⚠🔬💚📋📚🎉🏆🛡📬⚡💬💡📊]/g, '')
    .replace(/!\[.*?\]\(.*?\)/g, '')
    .replace(/\n{2,}/g, '. ')
    .replace(/\n/g, '. ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getBestVoice() {
  const voices = window.speechSynthesis?.getVoices() || [];
  const preferred = [
    'Google US English', 'Google UK English Female',
    'Samantha', 'Karen', 'Daniel', 'Moira',
    'Microsoft Aria Online', 'Microsoft Jenny Online',
    'Microsoft Zira', 'Microsoft David'
  ];
  for (const name of preferred) {
    const v = voices.find(vv => vv.name === name);
    if (v) return v;
  }
  return voices.find(v => v.lang?.startsWith('en')) || voices[0] || null;
}

export const VoiceProvider = ({ children, onWakeWordTrigger }) => {
  const [isListening, setIsListening]         = useState(false);
  const [transcript, setTranscript]           = useState('');
  const [isSpeaking, setIsSpeaking]           = useState(false);
  const [autoVoice, setAutoVoice]             = useState(true);
  const [speechSupported, setSpeechSupported] = useState(false);

  const recognitionRef  = useRef(null);
  const transcriptRef   = useRef('');
  const onSpeechEndRef  = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
      const rec = new SpeechRecognition();
      rec.continuous = false; // continuous = false automatically stops when user finishes speaking!
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onresult = (event) => {
        let current = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          current += event.results[i][0].transcript;
        }
        setTranscript(current);
        transcriptRef.current = current;

        const lower = current.toLowerCase();
        if (lower.includes('emergency') || lower.includes('help me') || lower.includes('craving panic') || lower.includes('relapse risk')) {
          onWakeWordTrigger?.();
        }
      };

      rec.onerror = (err) => {
        console.warn('[Speech Recognition Error]', err.error);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
        const finalCaptured = transcriptRef.current.trim();
        if (finalCaptured && onSpeechEndRef.current) {
          // Automatically trigger the registered speech-end handler!
          const handler = onSpeechEndRef.current;
          onSpeechEndRef.current = null;
          handler(finalCaptured);
        }
      };

      recognitionRef.current = rec;
    }
  }, [onWakeWordTrigger]);

  /**
   * startListening — optional onSpeechEnd callback gets called as soon as user stops speaking
   */
  const startListening = useCallback((onSpeechEnd = null) => {
    if (recognitionRef.current && !isListening) {
      setTranscript('');
      transcriptRef.current = '';
      if (typeof onSpeechEnd === 'function') {
        onSpeechEndRef.current = onSpeechEnd;
      }
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.warn('Recognition start error:', err);
      }
    }
  }, [isListening]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      try {
        recognitionRef.current.stop();
        setIsListening(false);
      } catch (err) {
        console.warn('Recognition stop error:', err);
      }
    }
  }, [isListening]);

  const speakText = useCallback((text, force = false) => {
    if (!('speechSynthesis' in window)) return;
    if (!text?.trim()) return;

    const clean = cleanForSpeech(text);
    if (!clean) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.rate   = 0.93;
    utterance.pitch  = 1.05;
    utterance.volume = 1;

    const voice = getBestVoice();
    if (voice) utterance.voice = voice;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend   = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }, []);

  const speakIfAuto = useCallback((text) => {
    if (autoVoice) speakText(text);
  }, [autoVoice, speakText]);

  const stopSpeaking = useCallback(() => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  }, []);

  return (
    <VoiceContext.Provider value={{
      speechSupported,
      isListening,       transcript,      setTranscript,
      startListening,    stopListening,
      isSpeaking,        speakText,       speakIfAuto,     stopSpeaking,
      autoVoice,         setAutoVoice
    }}>
      {children}
    </VoiceContext.Provider>
  );
};

export const useVoice = () => useContext(VoiceContext);
