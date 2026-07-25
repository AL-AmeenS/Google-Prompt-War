import React, { useEffect } from 'react';
import { useEmergency } from '../context/EmergencyContext';
import { BreathingVisualizer } from '../components/emergency/BreathingVisualizer';
import { CrisisHelplines, NearbyHospitals } from '../components/emergency/CrisisHelplines';
import { ShieldAlert, CheckCircle, Clock, PhoneCall, AlertTriangle, Sparkles } from 'lucide-react';

export const EmergencyPage = () => {
  const { isEmergencyActive, emergencyData, timerSeconds, activateEmergency, deactivateEmergency, loading } = useEmergency();

  useEffect(() => {
    if (!isEmergencyActive && !loading) {
      activateEmergency('button_click');
    }
  }, []);

  const formatTimer = (sec) => {
    const mins = Math.floor(sec / 60);
    const remainder = sec % 60;
    return `${mins}:${remainder < 10 ? '0' : ''}${remainder}`;
  };

  return (
    <div className="p-6 lg:p-10 space-y-8 max-w-6xl mx-auto min-h-screen">
      {/* Emergency Active Header */}
      <div className="bg-gradient-to-r from-rose-950 via-red-950 to-slate-950 p-6 rounded-3xl border border-rose-500/40 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-600 flex items-center justify-center shadow-lg shadow-rose-600/50 animate-bounce">
            <ShieldAlert className="w-8 h-8 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-black uppercase tracking-wider">
                Zero-Typing Mode Active
              </span>
              <span className="text-xs text-rose-300 font-semibold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Gemini Grounding Active
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-white mt-1">Crisis Intervention & Relapse Safety</h1>
            <p className="text-xs text-rose-200/80">Caregiver alerted automatically. Hands-free voice assistance enabled.</p>
          </div>
        </div>

        {/* Safety Countdown Timer & I am safe button */}
        <div className="flex items-center gap-4">
          <div className="bg-slate-950/80 px-4 py-2 rounded-2xl border border-rose-500/30 text-center">
            <span className="block text-[10px] text-rose-400 uppercase font-bold tracking-wider">Safety Monitor</span>
            <span className="text-2xl font-black text-white font-mono">{formatTimer(timerSeconds)}</span>
          </div>

          <button
            onClick={deactivateEmergency}
            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-3 rounded-2xl shadow-lg shadow-emerald-500/30 transition-all text-sm"
          >
            <CheckCircle className="w-5 h-5" />
            <span>I Am Safe Now</span>
          </button>
        </div>
      </div>

      {/* Guided Breathing Grounding Visualizer */}
      <BreathingVisualizer script={emergencyData?.groundingScript} />

      {/* Verified Crisis Support Hotlines */}
      <CrisisHelplines helplines={emergencyData?.crisisHelplines} />

      {/* Nearby Medical & Behavioral Hospitals */}
      <NearbyHospitals hospitals={emergencyData?.nearbyHospitals} />
    </div>
  );
};
