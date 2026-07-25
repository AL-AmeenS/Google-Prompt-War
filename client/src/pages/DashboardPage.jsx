import React, { useState, useEffect } from 'react';
import { AssignedCaregiverCard } from '../components/common/AssignedCaregiverCard';
import { StructuredAIResultPanel } from '../components/chat/StructuredAIResultPanel';
import { RealtimeChatModal } from '../components/chat/RealtimeChatModal';
import { StreakCard } from '../components/dashboard/StreakCard';
import { MoodTrackerChart, RiskScoreWidget } from '../components/dashboard/MoodTrackerChart';
import { dashboardService, patientAIService, moodService, caregiverService } from '../services/recoveryService';
import { useAuth } from '../context/AuthContext';
import { useEmergency } from '../context/EmergencyContext';
import { useVoice } from '../context/VoiceContext';
import { ShieldAlert, Sparkles, MessageSquare, Mic, MicOff, Image as ImageIcon, Smile, Send, CheckCircle2, Bot, ArrowRight, Activity, X } from 'lucide-react';

export const DashboardPage = () => {
  const { user } = useAuth();
  const { activateEmergency } = useEmergency();
  const { isListening, transcript, startListening, stopListening, setTranscript } = useVoice();

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeChatPartner, setActiveChatPartner] = useState(null);

  // Patient AI Health Assistant state
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiSelectedImage, setAiSelectedImage] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [structuredAssessment, setStructuredAssessment] = useState(null);

  // Mood modal
  const [showMoodModal, setShowMoodModal] = useState(false);
  const [moodRating, setMoodRating] = useState(8);
  const [cravingLevel, setCravingLevel] = useState(2);
  const [stressLevel, setStressLevel] = useState(3);
  const [triggerNote, setTriggerNote] = useState('');

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    if (transcript) setAiPrompt(transcript);
  }, [transcript]);

  const loadDashboard = async () => {
    try {
      const res = await dashboardService.getPatientDashboard();
      setDashboardData(res);
      if (res.aiAssessments?.length > 0 && !structuredAssessment) {
        setStructuredAssessment(res.aiAssessments[0].structuredResult);
      }
    } catch (err) {
      console.error('Error loading patient dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePatientAISubmit = async (e, customPrompt = null) => {
    e?.preventDefault();
    const promptToUse = customPrompt || aiPrompt;
    if (!promptToUse.trim() && !aiSelectedImage) return;

    setLoadingAI(true);
    try {
      const res = await patientAIService.assess(promptToUse, aiSelectedImage);
      setStructuredAssessment(res.assessment);
      setAiPrompt('');
      setAiSelectedImage(null);
      setTranscript('');
      if (isListening) stopListening();
      loadDashboard();
    } catch (err) {
      console.error('AI Assessment Error:', err);
    } finally {
      setLoadingAI(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setAiSelectedImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleMoodSubmit = async (e) => {
    e.preventDefault();
    try {
      await moodService.logMood({ moodRating, cravingLevel, stressLevel, triggerNote });
      setShowMoodModal(false);
      loadDashboard();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCompleteIntervention = async (id) => {
    try {
      await caregiverService.completeIntervention(id);
      loadDashboard();
    } catch (err) {
      console.error(err);
    }
  };

  const quickPrompts = [
    "I have a headache.",
    "I feel anxious.",
    "I cannot sleep.",
    "My stomach hurts.",
    "I feel stressed."
  ];

  if (loading) {
    return (
      <div className="p-8 text-center text-teal-400 flex items-center justify-center min-h-[60vh] gap-3">
        <Sparkles className="w-6 h-6 animate-spin" />
        <span className="font-semibold text-lg">Loading Patient Dashboard & AI Health Assistant...</span>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-10 space-y-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 p-6 rounded-3xl border border-slate-800">
        <div>
          <h1 className="text-3xl font-extrabold text-white">
            Welcome back, <span className="text-teal-400">{user?.name || 'Alex'}</span> 👋
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Recovery Focus: <span className="text-slate-200 font-semibold">{dashboardData?.primaryAddictionType}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowMoodModal(true)}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold px-4 py-2.5 rounded-xl border border-slate-700 transition-all"
          >
            <Smile className="w-4 h-4 text-amber-400" />
            <span>Log Daily Mood</span>
          </button>

          <button
            onClick={() => activateEmergency('button_click')}
            className="flex items-center gap-2 bg-gradient-to-r from-rose-600 to-red-500 hover:from-rose-500 hover:to-red-400 text-white font-bold px-5 py-2.5 rounded-xl shadow-lg shadow-rose-600/30 transition-all text-sm animate-pulse-glow"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Emergency Mode</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: ASSIGNED CAREGIVER CARD */}
      <AssignedCaregiverCard
        caregiver={dashboardData?.caregiver}
        onOpenChat={(cg) => setActiveChatPartner(cg)}
      />

      {/* SECTION 2: AI HEALTH ASSISTANT INPUT & QUICK SYMPTOM CHIPS */}
      <div className="bg-gradient-to-r from-teal-950 via-slate-900 to-slate-900 p-6 rounded-3xl border border-teal-500/40 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-teal-500/20 text-teal-400 border border-teal-500/30">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-white">AI Health Assistant</h2>
              <p className="text-xs text-slate-400">Describe physical or emotional symptoms using Text, Voice, or Image upload</p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold border border-teal-500/30">
            Gemini Structured AI
          </span>
        </div>

        {/* Quick Symptom Examples Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-400 mr-1">Quick Prompts:</span>
          {quickPrompts.map((qp, idx) => (
            <button
              key={idx}
              onClick={(e) => handlePatientAISubmit(e, qp)}
              disabled={loadingAI}
              className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-teal-500/20 text-teal-300 border border-slate-800 text-xs font-semibold transition-all hover:border-teal-500/40"
            >
              "{qp}"
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form onSubmit={handlePatientAISubmit} className="space-y-3 pt-1">
          <div className="flex items-center gap-2">
            <label className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-teal-400 cursor-pointer border border-slate-800">
              <ImageIcon className="w-5 h-5" />
              <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
            </label>

            <button
              type="button"
              onClick={isListening ? stopListening : () => startListening((t) => handlePatientAISubmit(null, t))}
              className={`p-3 rounded-xl border border-slate-800 ${isListening ? 'bg-rose-600 text-white animate-pulse' : 'bg-slate-950 hover:bg-slate-800 text-teal-400'}`}
              title={isListening ? "Listening... Auto-submits on pause" : "Click to speak"}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder={isListening ? "Listening to your voice..." : "Describe how you're feeling (e.g. 'I have a headache', 'I feel anxious')..."}
              className="flex-1 bg-slate-950 text-white text-sm rounded-xl px-4 py-3 border border-slate-800 focus:outline-none focus:border-teal-500"
            />

            <button
              type="submit"
              disabled={loadingAI || (!aiPrompt.trim() && !aiSelectedImage)}
              className="bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 font-bold px-6 py-3 rounded-xl text-xs flex items-center gap-1.5 shadow-lg shadow-teal-500/20"
            >
              <Sparkles className="w-4 h-4" />
              <span>{loadingAI ? 'Analyzing...' : 'Analyze Symptoms'}</span>
            </button>
          </div>

          {aiSelectedImage && (
            <div className="flex items-center gap-2 text-xs text-teal-300 bg-slate-950 p-2 rounded-xl border border-slate-800">
              <img src={aiSelectedImage} alt="Uploaded" className="w-8 h-8 rounded object-cover" />
              <span>Image attached for Gemini symptom check</span>
              <button type="button" onClick={() => setAiSelectedImage(null)} className="ml-auto text-rose-400">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </form>
      </div>

      {/* SECTION 3: STRUCTURED AI RESULT PANEL */}
      {structuredAssessment && (
        <StructuredAIResultPanel assessment={structuredAssessment} />
      )}

      {/* Assigned Caregiver AI Recovery Plans */}
      {dashboardData?.interventions?.length > 0 && (
        <div className="bg-slate-900/90 p-6 rounded-3xl border border-teal-500/30 space-y-4 shadow-xl">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-teal-400" /> Caregiver-Assigned Recovery Action Plan
          </h3>
          {dashboardData.interventions.map((item) => (
            <div key={item.id} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
              <p className="text-xs text-slate-300 italic">"{item.soothingMessage}"</p>
              <div className="bg-slate-900 p-3 rounded-xl text-xs text-slate-200">
                <strong className="text-teal-300 block mb-1">Gemini AI Solution:</strong>
                <p>{item.aiSolution}</p>
              </div>
              <div className="space-y-1 text-xs text-slate-300">
                {item.actionSteps?.map((step, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                    <span>{step}</span>
                  </div>
                ))}
              </div>
              {item.status !== 'completed' ? (
                <button
                  onClick={() => handleCompleteIntervention(item.id)}
                  className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs"
                >
                  Mark Plan Completed
                </button>
              ) : (
                <span className="text-xs text-emerald-400 font-bold">✓ Plan Completed</span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Overview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StreakCard streakDays={dashboardData?.streakDays} sobrietyStartDate={dashboardData?.sobrietyStartDate} />
        <RiskScoreWidget assessment={dashboardData?.latestRisk} />
      </div>

      {/* Patient Own Activity History */}
      <div className="bg-slate-900/90 p-6 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-teal-400" /> My Activity History & Completed Actions
          </h3>
          <span className="text-xs text-slate-400">{dashboardData?.recentActivities?.length || 0} Events</span>
        </div>

        <div className="space-y-2">
          {dashboardData?.recentActivities?.map((act) => (
            <div key={act.id} className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 flex items-center justify-between text-xs">
              <div className="space-y-0.5">
                <span className="font-bold text-teal-300">{act.actionType}</span>
                <p className="text-slate-300">{act.description}</p>
              </div>
              <span className="text-[10px] text-slate-500 font-mono shrink-0 ml-4">
                {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* REALTIME SOCKET.IO CHAT MODAL */}
      {activeChatPartner && (
        <RealtimeChatModal
          partner={activeChatPartner}
          onClose={() => setActiveChatPartner(null)}
        />
      )}

      {/* Mood Modal */}
      {showMoodModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 max-w-md w-full space-y-6">
            <h3 className="text-xl font-bold text-white">Log Today's Mood & Craving</h3>
            <form onSubmit={handleMoodSubmit} className="space-y-4">
              <div>
                <label className="text-xs text-slate-300 font-semibold block mb-1">Mood Rating (1-10): {moodRating}</label>
                <input type="range" min="1" max="10" value={moodRating} onChange={(e) => setMoodRating(e.target.value)} className="w-full accent-teal-500" />
              </div>
              <div>
                <label className="text-xs text-slate-300 font-semibold block mb-1">Craving Level (0-10): {cravingLevel}</label>
                <input type="range" min="0" max="10" value={cravingLevel} onChange={(e) => setCravingLevel(e.target.value)} className="w-full accent-rose-500" />
              </div>
              <div>
                <label className="text-xs text-slate-300 font-semibold block mb-1">Stress Level (0-10): {stressLevel}</label>
                <input type="range" min="0" max="10" value={stressLevel} onChange={(e) => setStressLevel(e.target.value)} className="w-full accent-amber-500" />
              </div>
              <div>
                <label className="text-xs text-slate-300 font-semibold block mb-1">Optional Note / Trigger</label>
                <input type="text" value={triggerNote} onChange={(e) => setTriggerNote(e.target.value)} placeholder="e.g. Work deadline stress" className="w-full bg-slate-950 text-white text-sm rounded-xl p-3 border border-slate-800" />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowMoodModal(false)} className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white">Cancel</button>
                <button type="submit" className="px-5 py-2.5 text-xs font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-xl">Save Log</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
