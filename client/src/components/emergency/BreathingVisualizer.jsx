import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, RefreshCw, Wind } from 'lucide-react';
import { useVoice } from '../../context/VoiceContext';

export const BreathingVisualizer = ({ script }) => {
  const [phase, setPhase] = useState('Inhale'); // Inhale (4s), Hold (4s), Exhale (4s), Rest (4s)
  const [seconds, setSeconds] = useState(4);
  const { speakText, stopSpeaking, isSpeaking } = useVoice();

  useEffect(() => {
    // Speak initial grounding text automatically when zero-typing mode starts
    if (script) {
      speakText(script);
    }
  }, [script]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          switch (phase) {
            case 'Inhale':
              setPhase('Hold');
              return 4;
            case 'Hold':
              setPhase('Exhale');
              return 4;
            case 'Exhale':
              setPhase('Rest');
              return 4;
            case 'Rest':
            default:
              setPhase('Inhale');
              return 4;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [phase]);

  const toggleAudio = () => {
    if (isSpeaking) {
      stopSpeaking();
    } else {
      speakText(script || "Inhale slowly for 4 seconds... Hold... Exhale slowly. You are safe.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-slate-900/90 rounded-3xl border border-teal-500/30 shadow-2xl relative overflow-hidden">
      {/* Decorative Glow */}
      <div className="absolute w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none -top-20 -left-20"></div>

      <div className="flex items-center justify-between w-full mb-6">
        <div className="flex items-center gap-2">
          <Wind className="w-5 h-5 text-teal-400" />
          <h3 className="text-lg font-bold text-white">Guided Grounding Breathing</h3>
        </div>
        <button
          onClick={toggleAudio}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            isSpeaking ? 'bg-teal-500 text-slate-950 shadow-lg shadow-teal-500/30' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
          }`}
        >
          {isSpeaking ? <Volume2 className="w-4 h-4 animate-bounce" /> : <VolumeX className="w-4 h-4" />}
          <span>{isSpeaking ? 'Mute AI Audio Voice' : 'Play Grounding Voice'}</span>
        </button>
      </div>

      {/* Breathing Circle Animation */}
      <div className="relative w-64 h-64 flex items-center justify-center my-6">
        <div
          className={`absolute w-48 h-48 rounded-full border-4 transition-all duration-1000 flex items-center justify-center ${
            phase === 'Inhale'
              ? 'scale-125 border-teal-400 bg-teal-500/20 shadow-[0_0_50px_rgba(20,184,166,0.5)]'
              : phase === 'Hold'
              ? 'scale-125 border-amber-400 bg-amber-500/20 shadow-[0_0_50px_rgba(245,158,11,0.5)]'
              : phase === 'Exhale'
              ? 'scale-90 border-emerald-400 bg-emerald-500/20 shadow-[0_0_50px_rgba(16,185,129,0.5)]'
              : 'scale-100 border-indigo-400 bg-indigo-500/20'
          }`}
        >
          <div className="text-center">
            <span className="block text-2xl font-black tracking-wider text-white uppercase">{phase}</span>
            <span className="block text-4xl font-extrabold text-teal-300 mt-1">{seconds}s</span>
          </div>
        </div>
      </div>

      {/* Script Guidance Box */}
      <div className="max-w-xl text-center bg-slate-950/60 p-4 rounded-2xl border border-slate-800 text-slate-200 text-sm leading-relaxed">
        <p className="font-medium text-teal-300 mb-1">AI Emergency Grounding Script:</p>
        <p className="italic">{script || "Take a deep breath in through your nose... 1, 2, 3, 4. Hold... and release. You are grounded."}</p>
      </div>
    </div>
  );
};
