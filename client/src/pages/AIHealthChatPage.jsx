import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { patientAIService } from '../services/recoveryService';
import {
  Mic, Send, Sparkles, Bot, User as UserIcon,
  Volume2, VolumeX, AlertCircle, RefreshCw, Image as ImageIcon,
  StopCircle, Loader2, X, Waves, ChevronDown
} from 'lucide-react';

// ─── Speech Recognition setup ─────────────────────────────────────────────────
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const speechSynth = window.speechSynthesis;

// ─── Severity badge ────────────────────────────────────────────────────────────
const SeverityBadge = ({ level }) => {
  const map = {
    Low:    'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    Medium: 'bg-amber-500/20   text-amber-300   border-amber-500/40',
    High:   'bg-rose-500/20    text-rose-300    border-rose-500/40',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase border ${map[level] || map.Low}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${level === 'High' ? 'bg-rose-400' : level === 'Medium' ? 'bg-amber-400' : 'bg-emerald-400'}`} />
      {level} Severity
    </span>
  );
};

// ─── Structured AI Result Accordion ──────────────────────────────────────────
const AIResultCard = ({ assessment }) => {
  const [open, setOpen] = useState(true);
  if (!assessment) return null;
  return (
    <div className="mt-3 rounded-2xl overflow-hidden border border-slate-700/50 shadow-lg">
      {/* Toggle header */}
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-2.5 bg-slate-900/90 text-xs font-bold text-slate-200 hover:bg-slate-800 transition-colors"
      >
        <div className="flex items-center gap-2 flex-wrap">
          <SeverityBadge level={assessment.severityLevel} />
          {assessment.caregiverAttentionRecommended && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase border bg-rose-500/20 text-rose-300 border-rose-500/40">
              <AlertCircle className="w-3 h-3" /> Caregiver Alert
            </span>
          )}
        </div>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="bg-slate-950/60 p-4 space-y-3 text-xs">
          {/* Causes */}
          {assessment.possibleCauses?.length > 0 && (
            <div className="space-y-1">
              <span className="font-bold text-indigo-300 flex items-center gap-1.5">🔬 Possible Causes <span className="font-normal text-slate-500">(Educational)</span></span>
              {assessment.possibleCauses.map((c, i) => (
                <p key={i} className="text-slate-300 pl-2 border-l-2 border-indigo-800">• {c}</p>
              ))}
            </div>
          )}

          {/* Self Care */}
          {assessment.suggestedSelfCare?.length > 0 && (
            <div className="space-y-1">
              <span className="font-bold text-emerald-300 flex items-center gap-1.5">💚 Suggested Self-Care</span>
              {assessment.suggestedSelfCare.map((s, i) => (
                <div key={i} className="flex items-start gap-2 bg-slate-900/60 px-3 py-2 rounded-xl">
                  <span className="text-emerald-400 font-bold flex-shrink-0">{i + 1}.</span>
                  <p className="text-slate-200 leading-relaxed">{s}</p>
                </div>
              ))}
            </div>
          )}

          {/* Next Steps */}
          {assessment.recommendedNextSteps?.length > 0 && (
            <div className="space-y-1">
              <span className="font-bold text-teal-300 flex items-center gap-1.5">📋 Recommended Next Steps</span>
              {assessment.recommendedNextSteps.map((s, i) => (
                <p key={i} className="text-slate-300 pl-2">→ {s}</p>
              ))}
            </div>
          )}

          {/* Precautions */}
          {assessment.generalPrecautions?.length > 0 && (
            <div className="space-y-1">
              <span className="font-bold text-amber-300 flex items-center gap-1.5">⚠ Precautions</span>
              {assessment.generalPrecautions.map((p, i) => (
                <p key={i} className="text-slate-300 pl-2">• {p}</p>
              ))}
            </div>
          )}

          {/* Resources */}
          {assessment.educationalResources?.length > 0 && (
            <div className="space-y-1 pt-1 border-t border-slate-800">
              <span className="font-bold text-slate-400 flex items-center gap-1.5">📚 Educational Resources</span>
              {assessment.educationalResources.map((r, i) => (
                <p key={i} className="text-teal-400 hover:text-teal-300 cursor-pointer pl-2">• {r}</p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Typing / Speaking Indicator ──────────────────────────────────────────────
const TypingIndicator = ({ speaking }) => (
  <div className="flex items-end gap-2 mb-4 animate-fade-in">
    <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-teal-500/20">
      <Bot className="w-4 h-4 text-white" />
    </div>
    <div className={`px-4 py-3 rounded-3xl rounded-bl-sm border shadow-md ${speaking ? 'bg-teal-900/40 border-teal-600/40' : 'bg-slate-800/80 border-slate-700/60'}`}>
      {speaking ? (
        <div className="flex items-center gap-1.5">
          <Waves className="w-4 h-4 text-teal-400 animate-pulse" />
          <span className="text-teal-300 text-xs font-semibold">Speaking response aloud...</span>
        </div>
      ) : (
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 bg-teal-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
          <div className="w-1.5 h-1.5 bg-teal-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
          <div className="w-1.5 h-1.5 bg-teal-400 rounded-full animate-bounce" />
        </div>
      )}
    </div>
  </div>
);

// ─── Chat Message Bubble ──────────────────────────────────────────────────────
const ChatBubble = ({ msg, onReadAloud, isSpeakingThis, autoVoice }) => {
  const isUser = msg.role === 'user';
  return (
    <div className={`flex items-end gap-2 mb-5 ${isUser ? 'flex-row-reverse' : ''} animate-fade-in`}>
      {/* Avatar */}
      <div className={`w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg ${
        isUser ? 'bg-gradient-to-br from-slate-600 to-slate-700' : 'bg-gradient-to-br from-teal-500 to-cyan-600 shadow-teal-500/20'
      }`}>
        {isUser ? <UserIcon className="w-4 h-4 text-slate-200" /> : <Bot className="w-4 h-4 text-white" />}
      </div>

      {/* Bubble */}
      <div className={`max-w-[82%] space-y-1 flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`px-4 py-3 rounded-3xl text-sm leading-relaxed border shadow-md ${
          isUser
            ? 'bg-gradient-to-br from-teal-600 to-cyan-700 text-white border-teal-500/30 rounded-br-sm'
            : 'bg-slate-800/80 text-slate-200 border-slate-700/60 rounded-bl-sm'
        }`}>
          {/* Image */}
          {msg.imagePreview && (
            <img src={msg.imagePreview} alt="Uploaded" className="w-44 h-32 rounded-xl object-cover mb-2 border border-slate-700" />
          )}
          {/* Voice badge */}
          {msg.isVoice && (
            <span className="text-[10px] font-bold uppercase tracking-widest text-teal-200/80 flex items-center gap-1 mb-1.5">
              <Mic className="w-3 h-3" /> Voice Message
            </span>
          )}
          <p className="whitespace-pre-line">{msg.content}</p>
          {/* Structured result */}
          {!isUser && msg.assessment && <AIResultCard assessment={msg.assessment} />}
        </div>

        {/* Meta row */}
        <div className={`flex items-center gap-2 px-1 ${isUser ? 'flex-row-reverse' : ''}`}>
          <span className="text-[10px] text-slate-600">{msg.time}</span>
          {!isUser && (
            <button
              onClick={() => onReadAloud(msg.voiceSummary || msg.content)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold transition-all border ${
                isSpeakingThis
                  ? 'bg-teal-500/20 text-teal-300 border-teal-500/40 animate-pulse scale-105'
                  : 'bg-slate-900/80 text-slate-300 border-slate-700/80 hover:text-teal-300 hover:border-teal-500/50 hover:bg-slate-800'
              }`}
              title="Play AI Voice Output"
            >
              {isSpeakingThis ? <Waves className="w-3.5 h-3.5 text-teal-400 animate-pulse" /> : <Volume2 className="w-3.5 h-3.5 text-teal-400" />}
              <span>{isSpeakingThis ? 'Speaking AI Response...' : 'Listen Voice Output'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
export const AIHealthChatPage = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'ai',
      content: `Hi ${user?.name?.split(' ')[0] || 'there'} 👋 I'm your AI Health Assistant, powered by Gemini AI.\n\nTell me how you're feeling — you can type, speak, or even upload an image of a symptom. I'll give you a detailed, personalized health assessment with clear care steps.\n\nExamples:\n• "I have a headache"\n• "I feel anxious and can't stop worrying"\n• "I haven't been able to sleep for two days"\n• "I'm having cravings right now"\n\nWhat's on your mind today?`,
      voiceSummary: `Hi! I'm your AI Health Assistant. Tell me how you're feeling — type, speak, or upload a photo of a symptom. I'm here to help.`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const [speaking, setSpeaking] = useState(false);
  const [autoVoice, setAutoVoice] = useState(true);   // auto-read every AI response
  const [isListening, setIsListening] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [recognitionError, setRecognitionError] = useState('');

  const bottomRef = useRef(null);
  const recognitionRef = useRef(null);
  const fileRef = useRef(null);
  const textareaRef = useRef(null);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Cancel TTS on unmount
  useEffect(() => () => speechSynth?.cancel(), []);

  // ─── Text-to-Speech ──────────────────────────────────────────────────────
  const readAloud = useCallback((text, msgId) => {
    if (!speechSynth || !text) return;
    speechSynth.cancel();

    // Clean text for TTS — remove markdown symbols, emoji, bullets
    const clean = text
      .replace(/[*_`#>•→]/g, '')
      .replace(/\n+/g, '. ')
      .replace(/\s+/g, ' ')
      .trim();

    const utter = new SpeechSynthesisUtterance(clean);
    utter.rate = 0.92;
    utter.pitch = 1.05;
    utter.volume = 1;

    // Prefer a natural-sounding voice
    const voices = speechSynth.getVoices();
    const preferred = voices.find(v =>
      v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Karen') || v.name.includes('Daniel')
    );
    if (preferred) utter.voice = preferred;

    utter.onstart = () => { setSpeaking(true); setSpeakingMsgId(msgId || null); };
    utter.onend = () => { setSpeaking(false); setSpeakingMsgId(null); };
    utter.onerror = () => { setSpeaking(false); setSpeakingMsgId(null); };

    speechSynth.speak(utter);
  }, []);

  const stopSpeaking = () => { speechSynth?.cancel(); setSpeaking(false); setSpeakingMsgId(null); };

  // ─── Image Upload ─────────────────────────────────────────────────────────
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImagePreview(ev.target.result);
      setImageBase64(ev.target.result.split(',')[1]);
    };
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setImageFile(null); setImagePreview(null); setImageBase64(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  // ─── Send Message ─────────────────────────────────────────────────────────
  const sendMessage = useCallback(async (text = inputText, isVoice = false) => {
    const trimmed = (text || '').trim();
    if (!trimmed && !imageBase64) return;

    stopSpeaking();

    const msgId = Date.now().toString();
    const userMsg = {
      id: msgId,
      role: 'user',
      content: trimmed || '(Image uploaded for symptom analysis)',
      isVoice,
      imagePreview,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setVoiceTranscript('');
    if (textareaRef.current) { textareaRef.current.style.height = 'auto'; }
    clearImage();
    setLoading(true);

    try {
      const res = await patientAIService.getAssessment(trimmed || 'Image symptom check', imageBase64);
      const assessment = res.assessment || {};
      const aiContent = assessment.aiAssessment || "I have reviewed your input. Please see the structured assessment below.";
      const voiceSummary = assessment.voiceSummary || aiContent;

      const aiMsgId = (Date.now() + 1).toString();
      const aiMsg = {
        id: aiMsgId,
        role: 'ai',
        content: aiContent,
        assessment,
        voiceSummary,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, aiMsg]);

      // Always auto-read the AI voice summary aloud
      if (autoVoice) {
        setTimeout(() => readAloud(voiceSummary, aiMsgId), 400);
      }
    } catch (err) {
      const errId = (Date.now() + 2).toString();
      const errMsg = {
        id: errId,
        role: 'ai',
        content: "I'm sorry — I had trouble processing your request. Please check your connection and try again.",
        voiceSummary: "I'm sorry, I encountered an issue. Please try again.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, errMsg]);
      if (autoVoice) setTimeout(() => readAloud(errMsg.voiceSummary, errId), 400);
    } finally {
      setLoading(false);
    }
  }, [inputText, imageBase64, imagePreview, autoVoice, readAloud]);

  const voiceTranscriptRef = useRef('');
  const sendMessageRef = useRef(sendMessage);

  useEffect(() => {
    sendMessageRef.current = sendMessage;
  }, [sendMessage]);

  // ─── Voice Recognition ────────────────────────────────────────────────────
  const startListening = useCallback(() => {
    if (!SpeechRecognition) {
      setRecognitionError('Voice input is not supported in this browser. Please use Chrome or Edge.');
      return;
    }
    setRecognitionError('');
    speechSynth?.cancel(); // stop speaking when user starts talking
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    voiceTranscriptRef.current = '';

    recognition.onstart = () => {
      setIsListening(true);
      setVoiceTranscript('');
      voiceTranscriptRef.current = '';
    };
    recognition.onresult = (e) => {
      const t = Array.from(e.results).map(r => r[0].transcript).join('');
      setVoiceTranscript(t);
      setInputText(t);
      voiceTranscriptRef.current = t;
    };
    recognition.onerror = (e) => {
      setRecognitionError(`Mic error: ${e.error}. Please try again.`);
      setIsListening(false);
    };
    recognition.onend = () => {
      setIsListening(false);
      const textToSend = voiceTranscriptRef.current.trim();
      if (textToSend && sendMessageRef.current) {
        sendMessageRef.current(textToSend, true);
        voiceTranscriptRef.current = '';
      }
    };
    recognitionRef.current = recognition;
    recognition.start();
  }, []);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  // Enter key
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  // Voice send
  const handleVoiceSend = () => {
    stopListening();
    const text = inputText.trim();
    if (text) setTimeout(() => sendMessage(text, true), 200);
  };

  const clearChat = () => {
    stopSpeaking();
    const id = 'reset-' + Date.now();
    setMessages([{
      id,
      role: 'ai',
      content: `Chat cleared! I'm always here, ${user?.name?.split(' ')[0] || 'friend'}. How are you feeling right now?`,
      voiceSummary: `Chat cleared! I'm always here. How are you feeling right now?`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }]);
    if (autoVoice) setTimeout(() => readAloud(`Chat cleared! How are you feeling right now?`, id), 300);
  };

  const quickPrompts = [
    "I have a headache",
    "I feel anxious",
    "I can't sleep",
    "I'm having cravings",
    "My stomach hurts",
    "I feel depressed",
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-61px)] bg-slate-950">
      {/* ── Header ── */}
      <div className="flex items-center justify-between px-5 py-3 bg-slate-900/98 border-b border-slate-800 backdrop-blur-sm flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-teal-500/30">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-slate-900 animate-pulse" />
          </div>
          <div>
            <h2 className="font-extrabold text-white text-sm tracking-tight">AI Health Assistant</h2>
            <p className="text-[10px] text-teal-400 font-semibold">Gemini AI · Voice + Text + Image · Real-time</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Auto-Voice Toggle */}
          <button
            onClick={() => { if (autoVoice) stopSpeaking(); setAutoVoice(v => !v); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
              autoVoice
                ? 'bg-teal-500/20 text-teal-300 border-teal-500/40 hover:bg-teal-500/30'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
            title={autoVoice ? 'Auto-voice ON — click to mute' : 'Auto-voice OFF — click to enable'}
          >
            {autoVoice ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{autoVoice ? 'Voice On' : 'Voice Off'}</span>
          </button>
          {speaking && (
            <button onClick={stopSpeaking} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30 hover:bg-amber-500/30 transition-all animate-pulse">
              <StopCircle className="w-3.5 h-3.5" /> Stop
            </button>
          )}
          <button onClick={clearChat} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all">
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear</span>
          </button>
        </div>
      </div>

      {/* ── Quick Prompt Chips ── */}
      <div className="flex items-center gap-2 px-5 py-2.5 bg-slate-900/60 border-b border-slate-800/60 overflow-x-auto flex-shrink-0">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex-shrink-0">Quick:</span>
        {quickPrompts.map((qp) => (
          <button
            key={qp}
            onClick={() => sendMessage(qp, false)}
            disabled={loading}
            className="flex-shrink-0 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-teal-500/20 text-teal-400 border border-slate-800 hover:border-teal-500/40 text-xs font-semibold transition-all whitespace-nowrap"
          >
            {qp}
          </button>
        ))}
      </div>

      {/* ── Chat Messages ── */}
      <div className="flex-1 overflow-y-auto px-4 md:px-8 py-5">
        <div className="flex items-center justify-center mb-5">
          <div className="flex items-center gap-2 px-4 py-1.5 bg-slate-900/60 rounded-full border border-slate-800 text-[10px] text-slate-500">
            <Sparkles className="w-3 h-3 text-teal-400" />
            <span>Secure AI Session · For educational purposes only · Not a medical diagnosis</span>
          </div>
        </div>

        {messages.map((msg) => (
          <ChatBubble
            key={msg.id}
            msg={msg}
            onReadAloud={(text) => readAloud(text, msg.id)}
            isSpeakingThis={speakingMsgId === msg.id}
            autoVoice={autoVoice}
          />
        ))}

        {loading && <TypingIndicator speaking={false} />}
        {speaking && !loading && <TypingIndicator speaking={true} />}
        <div ref={bottomRef} />
      </div>

      {/* ── Input Area ── */}
      <div className="flex-shrink-0 bg-slate-900/98 border-t border-slate-800 px-4 md:px-6 pt-3 pb-4 space-y-2.5" role="region" aria-label="AI Chat Input Section">

        {/* Voice transcript banner */}
        {isListening && (
          <div className="flex items-center gap-2 bg-teal-500/10 border border-teal-500/30 rounded-2xl px-4 py-2.5 text-xs animate-pulse" aria-live="polite" role="status">
            <span className="w-2 h-2 bg-teal-400 rounded-full animate-ping flex-shrink-0" />
            <span className="text-teal-300 font-semibold flex-1 truncate italic">
              {voiceTranscript ? `"${voiceTranscript}"` : 'Listening... Speak your question now.'}
            </span>
            <span className="text-[10px] text-teal-400 font-bold bg-teal-500/20 px-2.5 py-1 rounded-xl border border-teal-500/30 flex-shrink-0">
              ⚡ Auto-submits when you stop speaking
            </span>
          </div>
        )}

        {/* Image preview */}
        {imagePreview && (
          <div className="flex items-center gap-3 bg-slate-800/60 rounded-2xl px-3 py-2 border border-slate-700">
            <img src={imagePreview} alt="Attached symptom preview" className="h-12 w-16 rounded-xl object-cover" />
            <div className="flex-1 text-xs text-slate-300 truncate">{imageFile?.name}</div>
            <button onClick={clearImage} className="text-slate-500 hover:text-rose-400 transition-colors" aria-label="Remove image">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Error */}
        {recognitionError && (
          <p className="text-xs text-rose-400 flex items-center gap-1.5" role="alert">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" /> {recognitionError}
          </p>
        )}

        {/* Prominent Voice Assistant Bar */}
        <div className="flex items-center justify-center pb-1">
          <button
            type="button"
            onClick={isListening ? stopListening : startListening}
            disabled={loading}
            aria-label={isListening ? 'Listening... Auto-submits when speech stops' : 'Tap to speak to AI Voice Search Assistant'}
            className={`w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-extrabold text-xs transition-all shadow-xl border ${
              isListening
                ? 'bg-gradient-to-r from-rose-600 to-red-500 text-white border-rose-400 shadow-rose-600/40 animate-pulse scale-105'
                : 'bg-gradient-to-r from-teal-500 via-cyan-500 to-emerald-400 text-slate-950 border-teal-300 hover:scale-105 shadow-teal-500/30'
            }`}
          >
            {isListening ? (
              <>
                <span className="w-2.5 h-2.5 bg-white rounded-full animate-ping" />
                <Mic className="w-4 h-4 text-white" />
                <span>Listening... Speak Now (Auto-submits on pause)</span>
              </>
            ) : (
              <>
                <div className="p-1 rounded-lg bg-slate-950/20">
                  <Mic className="w-4 h-4 text-slate-950" />
                </div>
                <span>Tap to Speak (Voice Search Assistant)</span>
                <Sparkles className="w-3.5 h-3.5 text-slate-950 opacity-80" />
              </>
            )}
          </button>
        </div>

        {/* Main input row */}
        <div className="flex items-end gap-2">
          {/* Image button */}
          <input type="file" accept="image/*" ref={fileRef} onChange={handleImageUpload} className="hidden" id="symptom-image-input" aria-label="Upload symptom image" />
          <button
            onClick={() => fileRef.current?.click()}
            aria-label="Attach symptom image"
            className="w-10 h-10 flex-shrink-0 rounded-2xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-teal-400 transition-all border border-slate-700 hover:border-teal-600"
            title="Attach symptom image"
          >
            <ImageIcon className="w-4 h-4" />
          </button>

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Or type here... e.g. I have a headache, I feel anxious"
            rows={1}
            disabled={loading || isListening}
            className="flex-1 bg-slate-800/80 text-white text-sm rounded-2xl px-4 py-3 border border-slate-700 focus:outline-none focus:border-teal-500 resize-none placeholder-slate-500 leading-relaxed transition-colors"
            style={{ minHeight: '44px', maxHeight: '140px', overflowY: 'auto' }}
            onInput={(e) => {
              e.target.style.height = 'auto';
              e.target.style.height = Math.min(e.target.scrollHeight, 140) + 'px';
            }}
          />

          {/* Compact Mic button in input bar */}
          <button
            onClick={isListening ? stopListening : startListening}
            disabled={loading}
            className={`w-10 h-10 flex-shrink-0 rounded-2xl flex items-center justify-center transition-all border ${
              isListening
                ? 'bg-rose-500 border-rose-400 text-white shadow-lg shadow-rose-500/30 scale-110 animate-pulse'
                : 'bg-teal-500/20 border-teal-500/40 text-teal-300 hover:bg-teal-500/30'
            }`}
            title={isListening ? 'Listening...' : 'Speak'}
          >
            {isListening ? <StopCircle className="w-4 h-4" /> : <Mic className="w-4 h-4 text-teal-400" />}
          </button>

          {/* Send button */}
          <button
            onClick={() => sendMessage()}
            disabled={loading || (!inputText.trim() && !imageBase64)}
            className="w-10 h-10 flex-shrink-0 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center text-white shadow-lg shadow-teal-500/25 hover:shadow-teal-500/50 disabled:opacity-40 transition-all hover:scale-105 active:scale-95"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </div>

        {/* Bottom hint */}
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] text-slate-500">🎤 Voice assistant auto-submits on speech end &nbsp;·&nbsp; 🔊 Audio output auto-plays</span>
          <span className="text-[10px] text-slate-500 flex items-center gap-1">
            {autoVoice && <span className="text-teal-400 font-semibold">🔊 Audio Output Active</span>}
            <Sparkles className="w-2.5 h-2.5 text-slate-600 ml-1" /> Gemini AI
          </span>
        </div>
      </div>
    </div>
  );
};
