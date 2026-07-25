import React, { useState, useEffect } from 'react';
import { caregiverService, caregiverAIService, messageService, dashboardService } from '../services/recoveryService';
import { useVoice } from '../context/VoiceContext';
import { RealtimeChatModal } from '../components/chat/RealtimeChatModal';
import { CaregiverAIToolkit } from '../components/caregiver/CaregiverAIToolkit';
import { Users, ShieldCheck, Heart, AlertTriangle, Send, Sparkles, Activity, PhoneCall, CheckCircle, ArrowRight, Bot, UserPlus, X, Mail, Copy, Edit3, MessageSquare, Mic, MicOff, Image as ImageIcon, Volume2, VolumeX, StopCircle, Waves } from 'lucide-react';

export const CaregiverDashboardPage = () => {
  const { isListening, transcript, startListening, stopListening, setTranscript, speakText, isSpeaking, stopSpeaking, autoVoice, setAutoVoice } = useVoice();

  const [dashboardData, setDashboardData] = useState(null);
  const [patients, setPatients] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [loading, setLoading] = useState(true);

  // Active Realtime Chat Modal Partner
  const [activeChatPartner, setActiveChatPartner] = useState(null);

  // Caregiver AI Assistant State
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiSelectedImage, setAiSelectedImage] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [structuredGuidance, setStructuredGuidance] = useState(null);
  const [editableMessage, setEditableMessage] = useState('');
  const [copyNotice, setCopyNotice] = useState(false);
  const [sendNotice, setSendNotice] = useState(false);

  // Add Patient Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPatientName, setNewPatientName] = useState('');
  const [newPatientEmail, setNewPatientEmail] = useState('');
  const [newPatientPass, setNewPatientPass] = useState('password123');
  const [newAddictionType, setNewAddictionType] = useState('General Recovery Support');
  const [addNotice, setAddNotice] = useState('');

  useEffect(() => {
    loadCaregiverData();
  }, []);

  useEffect(() => {
    if (transcript) setAiPrompt(transcript);
  }, [transcript]);

  const loadCaregiverData = async () => {
    try {
      const data = await dashboardService.getCaregiverDashboard();
      setDashboardData(data);
      setPatients(data.assignedPatients || []);
      if (data.assignedPatients?.length > 0 && !selectedPatientId) {
        setSelectedPatientId(data.assignedPatients[0].id);
      }
    } catch (err) {
      console.error('Error fetching caregiver dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const selectedPatient = patients.find(p => p.id === selectedPatientId) || patients[0];

  const handleCaregiverAISubmit = async (e, customPrompt = null) => {
    e?.preventDefault();
    const promptToUse = customPrompt || aiPrompt;
    if (!promptToUse.trim() && !aiSelectedImage) return;

    setLoadingAI(true);
    stopSpeaking();
    try {
      const res = await caregiverAIService.guidance(promptToUse, selectedPatient?.id, aiSelectedImage);
      setStructuredGuidance(res.guidance);
      setEditableMessage(
        `Hi ${selectedPatient?.name?.split(' ')[0] || 'there'}, regarding your recent symptoms: ${res.guidance.generalCareSuggestions?.join('. ')}. Please rest and let me know if you need anything!`
      );
      setAiPrompt('');
      setAiSelectedImage(null);
      setTranscript('');
      if (isListening) stopListening();

      // Read output aloud automatically via TTS!
      const speechTextToRead = `Clinical guidance generated for ${selectedPatient?.name?.split(' ')[0] || 'patient'}. Summary: ${res.guidance.patientSummary}. Recommended care suggestions: ${res.guidance.generalCareSuggestions?.join('. ')}`;
      speakText(speechTextToRead);
    } catch (err) {
      console.error('Caregiver AI Error:', err);
    } finally {
      setLoadingAI(false);
    }
  };

  const handleCopyResponse = () => {
    navigator.clipboard.writeText(editableMessage);
    setCopyNotice(true);
    setTimeout(() => setCopyNotice(false), 2000);
  };

  const handleSendToPatientChat = async () => {
    if (!editableMessage.trim() || !selectedPatient) return;
    try {
      const conversationId = ['usr-caregiver', selectedPatient.id].sort().join('_');
      await messageService.sendMessage({
        conversationId,
        receiverId: selectedPatient.id,
        text: `[Caregiver AI Recommendation]: ${editableMessage}`,
        status: 'Delivered'
      });
      setSendNotice(true);
      setTimeout(() => setSendNotice(false), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddPatientSubmit = async (e) => {
    e.preventDefault();
    if (!newPatientName || !newPatientEmail) return;
    try {
      await caregiverService.addPatient({
        name: newPatientName,
        email: newPatientEmail,
        password: newPatientPass,
        primaryAddictionType: newAddictionType
      });
      setAddNotice(`Patient ${newPatientName} added successfully! Email: ${newPatientEmail} / Password: ${newPatientPass}`);
      setNewPatientName('');
      setNewPatientEmail('');
      loadCaregiverData();
      setTimeout(() => setAddNotice(''), 5000);
      setShowAddModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  const quickCaregiverPrompts = [
    "My patient has had a headache for two days. What general guidance should I provide?",
    "My patient is feeling anxious and restless tonight.",
    "What general care suggestions should I give for withdrawal fatigue?"
  ];

  if (loading) {
    return (
      <div className="p-8 text-center text-amber-400 flex items-center justify-center min-h-[60vh] gap-3">
        <Sparkles className="w-6 h-6 animate-spin" />
        <span className="font-semibold text-lg">Loading Caregiver Dashboard & AI Assistant...</span>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-10 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 p-6 rounded-3xl border border-slate-800">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
            <Users className="w-8 h-8 text-amber-400" /> Caregiver Dashboard & AI Care Advisor
          </h1>
          <p className="text-sm text-slate-400 mt-1">Monitor assigned patients, consult Gemini AI on care guidance, and send recommendations directly into patient chat.</p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold px-5 py-3 rounded-xl shadow-lg shadow-amber-500/20 text-xs transition-all self-start"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add New Patient User</span>
        </button>
      </div>

      {addNotice && (
        <div className="bg-emerald-500/20 text-emerald-300 p-4 rounded-2xl border border-emerald-500/40 text-xs font-bold flex items-center gap-2">
          <CheckCircle className="w-5 h-5" /> {addNotice}
        </div>
      )}

      {/* CAREGIVER AI ASSISTANT SECTION */}
      <div className="bg-gradient-to-r from-amber-950/70 via-slate-900 to-slate-900 p-6 rounded-3xl border border-amber-500/40 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-white">Caregiver AI Assistant</h2>
              <p className="text-xs text-slate-400">Ask Gemini AI for care suggestions regarding <strong className="text-amber-300">{selectedPatient?.name}</strong></p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30">
            Gemini Clinical Guidance
          </span>
        </div>

        {/* Example Prompt Chips */}
        <div className="space-y-1.5">
          <span className="text-xs font-bold text-slate-400">Example Prompts:</span>
          <div className="flex flex-wrap items-center gap-2">
            {quickCaregiverPrompts.map((qp, idx) => (
              <button
                key={idx}
                onClick={(e) => handleCaregiverAISubmit(e, qp)}
                disabled={loadingAI}
                className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-amber-500/20 text-amber-300 border border-slate-800 text-xs font-semibold transition-all hover:border-amber-500/40 text-left"
              >
                "{qp}"
              </button>
            ))}
          </div>
        </div>

        {/* Voice Listening Banner */}
        {isListening && (
          <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 rounded-2xl px-4 py-2.5 text-xs animate-pulse">
            <span className="w-2 h-2 bg-amber-400 rounded-full animate-ping flex-shrink-0" />
            <span className="text-amber-300 font-semibold flex-1 truncate italic">
              {transcript ? `"${transcript}"` : 'Listening... Speak your patient situation or question now.'}
            </span>
            <span className="text-[10px] text-amber-400 font-bold bg-amber-500/20 px-2.5 py-1 rounded-xl border border-amber-500/30 flex-shrink-0">
              ⚡ Auto-submits when speech stops
            </span>
          </div>
        )}

        {/* Prominent Voice Assistant Bar (Matches AI Voice Assistant Style) */}
        <div className="flex items-center justify-center pt-1 pb-1">
          <button
            type="button"
            onClick={isListening ? stopListening : () => startListening((t) => handleCaregiverAISubmit(null, t))}
            disabled={loadingAI}
            className={`w-full flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-extrabold text-xs transition-all shadow-xl border ${
              isListening
                ? 'bg-gradient-to-r from-rose-600 to-red-500 text-white border-rose-400 shadow-rose-600/40 animate-pulse scale-105'
                : 'bg-gradient-to-r from-amber-500 via-orange-400 to-yellow-400 text-slate-950 border-amber-300 hover:scale-105 shadow-amber-500/30'
            }`}
            title={isListening ? 'Listening... Auto-submits when speech stops' : 'Tap to speak to Caregiver AI Voice Assistant'}
          >
            {isListening ? (
              <>
                <span className="w-2.5 h-2.5 bg-white rounded-full animate-ping" />
                <Mic className="w-4 h-4 text-white" />
                <span>Listening... Speak Patient Situation (Auto-submits on pause)</span>
              </>
            ) : (
              <>
                <div className="p-1 rounded-lg bg-slate-950/20">
                  <Mic className="w-4 h-4 text-slate-950" />
                </div>
                <span>Tap to Speak (Caregiver AI Voice Assistant)</span>
                <Sparkles className="w-3.5 h-3.5 text-slate-950 opacity-80" />
              </>
            )}
          </button>
        </div>

        {/* Input Bar */}
        <form onSubmit={handleCaregiverAISubmit} className="space-y-3 pt-1">
          <div className="flex items-center gap-2">
            <label className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-amber-400 cursor-pointer border border-slate-800 flex-shrink-0" title="Attach symptom image">
              <ImageIcon className="w-5 h-5" />
              <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                const f = e.target.files[0];
                if (f) {
                  const r = new FileReader();
                  r.onloadend = () => setAiSelectedImage(r.result);
                  r.readAsDataURL(f);
                }
              }} />
            </label>

            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder={`Or type here... e.g. 'My patient ${selectedPatient?.name || ''} has had a headache for two days'`}
              className="flex-1 bg-slate-950 text-white text-sm rounded-xl px-4 py-3 border border-slate-800 focus:outline-none focus:border-amber-500"
            />

            <button
              type="submit"
              disabled={loadingAI || (!aiPrompt.trim() && !aiSelectedImage)}
              className="bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold px-6 py-3 rounded-xl text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/20 flex-shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              <span>{loadingAI ? 'Consulting...' : 'Get AI Guidance'}</span>
            </button>
          </div>
        </form>

        {/* Structured AI Guidance Response Card */}
        {structuredGuidance && (
          <div className="bg-slate-950 p-6 rounded-3xl border border-amber-500/40 space-y-5 mt-4 text-slate-100 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> Gemini AI Guidance for {selectedPatient?.name}
              </span>
              <div className="flex items-center gap-2">
                {/* Voice output control button */}
                <button
                  type="button"
                  onClick={() => {
                    if (isSpeaking) {
                      stopSpeaking();
                    } else {
                      const text = `Clinical guidance for ${selectedPatient?.name?.split(' ')[0]}. Summary: ${structuredGuidance.patientSummary}. Care suggestions: ${structuredGuidance.generalCareSuggestions?.join('. ')}`;
                      speakText(text);
                    }
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border transition-all ${
                    isSpeaking
                      ? 'bg-amber-500/30 text-amber-300 border-amber-500/50 animate-pulse'
                      : 'bg-slate-900 text-amber-400 border-slate-800 hover:bg-amber-500/20'
                  }`}
                  title="Read guidance aloud"
                >
                  {isSpeaking ? <Waves className="w-3.5 h-3.5 animate-pulse text-amber-300" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{isSpeaking ? 'Speaking...' : 'Read Aloud'}</span>
                </button>

                <span className="text-[10px] font-bold px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300">
                  Generated (Voice & Text)
                </span>
              </div>
            </div>

            <div className="space-y-1 bg-slate-900 p-3 rounded-xl border border-slate-800 text-xs">
              <strong className="text-amber-300 block">Patient Situation Summary:</strong>
              <p>{structuredGuidance.patientSummary}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 space-y-2">
                <span className="font-bold text-emerald-400 block">General Care Suggestions</span>
                <ul className="space-y-1">
                  {structuredGuidance.generalCareSuggestions?.map((s, idx) => (
                    <li key={idx} className="text-slate-300 text-[11px]">• {s}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 space-y-2">
                <span className="font-bold text-amber-300 block">Questions to Ask Patient</span>
                <ul className="space-y-1">
                  {structuredGuidance.questionsToAskPatient?.map((q, idx) => (
                    <li key={idx} className="text-slate-300 text-[11px]">• {q}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="bg-slate-900/60 p-3.5 rounded-xl text-xs space-y-1">
              <strong className="text-slate-300 block">Medical Evaluation Advice:</strong>
              <p className="text-slate-400">{structuredGuidance.medicalEvaluationRecommended}</p>
            </div>

            {/* Caregiver Edit & Direct Chat Forwarding Box */}
            <div className="bg-slate-900 p-4 rounded-2xl border border-amber-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <Edit3 className="w-4 h-4" /> Edit & Forward Advice Directly to Patient Chat
                </span>
                {sendNotice && (
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" /> Sent to {selectedPatient?.name}'s Chat!
                  </span>
                )}
              </div>

              <textarea
                value={editableMessage}
                onChange={(e) => setEditableMessage(e.target.value)}
                rows="3"
                className="w-full bg-slate-950 text-white text-xs rounded-xl p-3 border border-slate-800 focus:outline-none focus:border-amber-400"
              />

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={handleCopyResponse}
                  className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold px-4 py-2 rounded-xl"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copyNotice ? 'Copied!' : 'Copy Text'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSendToPatientChat}
                  className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 text-xs font-bold px-5 py-2 rounded-xl shadow-lg shadow-amber-500/20"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Send Directly to {selectedPatient?.name?.split(' ')[0]}'s Chat</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* PATIENT LIST & DASHBOARD OVERVIEW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Selected Patient Overview Card */}
        {selectedPatient && (
          <div className="bg-slate-900/90 p-6 rounded-3xl border border-slate-800 space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Assigned Patients ({patients.length})</label>
              <select
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
                className="w-full bg-slate-950 text-white font-bold text-sm rounded-xl p-3 border border-amber-500/40 focus:outline-none focus:border-amber-400"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({p.email})</option>
                ))}
              </select>
            </div>

            <div className="space-y-6 pt-2">
              <div className="flex items-center gap-4 border-b border-slate-800 pb-4">
                <img src={selectedPatient.avatar} alt={selectedPatient.name} className="w-14 h-14 rounded-2xl object-cover border-2 border-amber-400" />
                <div>
                  <h3 className="font-bold text-white text-lg">{selectedPatient.name}</h3>
                  <p className="text-xs text-slate-400">{selectedPatient.primaryAddictionType}</p>
                  <span className="text-[11px] font-bold text-amber-400">{selectedPatient.streakDays} Days Sobriety Streak</span>
                </div>
              </div>

              {/* Risk Indicator */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Relapse Risk Indicator</span>
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-black text-emerald-400">{selectedPatient.latestRisk?.riskScore || 28} / 100</span>
                  <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 text-xs font-bold">
                    {selectedPatient.latestRisk?.riskLevel || 'Low'} Risk
                  </span>
                </div>
              </div>

              <button
                onClick={() => setActiveChatPartner(selectedPatient)}
                className="flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-3 rounded-xl shadow-lg shadow-amber-500/20 text-xs w-full"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Open Live Chat with {selectedPatient.name.split(' ')[0]}</span>
              </button>
            </div>
          </div>
        )}

        {/* AI Assessment History & Recent Messages Feed */}
        <div className="lg:col-span-2 space-y-6">
          {/* AI Assessment History */}
          <div className="bg-slate-900/90 p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-amber-400" /> AI Assessment History ({selectedPatient?.name})
            </h3>

            {selectedPatient?.aiAssessmentHistory?.length > 0 ? (
              <div className="space-y-3">
                {selectedPatient.aiAssessmentHistory.map((item) => (
                  <div key={item.id} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2 text-xs">
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-amber-300">Prompt: "{item.prompt}"</span>
                      <span className="text-[10px] text-slate-500">{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="text-slate-300">{item.structuredResult?.aiAssessment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">No recorded AI assessment history yet for this patient.</p>
            )}
          </div>
        </div>
      </div>

      {/* ═══ CAREGIVER AI TOOLKIT — 6 Advanced Gemini AI Tools ═══ */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 bg-slate-900/80 px-4 py-2.5 rounded-2xl border border-amber-500/20">
          <span className="text-xs font-extrabold uppercase tracking-widest text-amber-400">Advanced Caregiver AI Toolkit</span>
          <span className="ml-auto text-[10px] text-slate-400">Powered by Google Gemini</span>
        </div>
        <CaregiverAIToolkit selectedPatient={selectedPatient} />
      </div>

      {/* REALTIME SOCKET.IO CHAT MODAL */}
      {activeChatPartner && (
        <RealtimeChatModal
          partner={activeChatPartner}
          onClose={() => setActiveChatPartner(null)}
        />
      )}

      {/* Add New Patient Modal Form */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 max-w-md w-full space-y-5 relative">
            <button onClick={() => setShowAddModal(false)} className="absolute top-5 right-5 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-amber-400" /> Add New Patient Account
              </h3>
              <p className="text-xs text-slate-400">Register a new patient account under your caregiver supervision.</p>
            </div>

            <form onSubmit={handleAddPatientSubmit} className="space-y-4">
              <div>
                <label className="text-xs text-slate-300 font-semibold block mb-1">Patient Full Name</label>
                <input
                  type="text"
                  value={newPatientName}
                  onChange={(e) => setNewPatientName(e.target.value)}
                  placeholder="e.g. Jordan Lee"
                  className="w-full bg-slate-950 text-white text-sm rounded-xl p-3 border border-slate-800 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 font-semibold block mb-1">Patient Email Address</label>
                <input
                  type="email"
                  value={newPatientEmail}
                  onChange={(e) => setNewPatientEmail(e.target.value)}
                  placeholder="jordan@recoveryai.org"
                  className="w-full bg-slate-950 text-white text-sm rounded-xl p-3 border border-slate-800 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 font-semibold block mb-1">Initial Password</label>
                <input
                  type="text"
                  value={newPatientPass}
                  onChange={(e) => setNewPatientPass(e.target.value)}
                  className="w-full bg-slate-950 text-white text-sm rounded-xl p-3 border border-slate-800 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 font-semibold block mb-1">Primary Recovery Focus</label>
                <input
                  type="text"
                  value={newAddictionType}
                  onChange={(e) => setNewAddictionType(e.target.value)}
                  placeholder="e.g. Alcohol & Prescription Opioids"
                  className="w-full bg-slate-950 text-white text-sm rounded-xl p-3 border border-slate-800 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white">Cancel</button>
                <button type="submit" className="px-5 py-2.5 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl">Create Patient Account</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
