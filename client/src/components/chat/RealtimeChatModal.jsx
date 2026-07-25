import React, { useState, useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../../context/AuthContext';
import { messageService } from '../../services/recoveryService';
import {
  Send, Mic, StopCircle, Image as ImageIcon, X,
  Check, CheckCheck, Volume2, VolumeX, Waves, Loader2, Sparkles
} from 'lucide-react';

// ── Local Speech Recognition (independent of VoiceContext, no wake-word) ──────
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const synth = window.speechSynthesis;

function cleanForTTS(text = '') {
  return text
    .replace(/[*_`#>~|•→✅⚠🔬💚📋📚]/g, '')
    .replace(/\n+/g, '. ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getBestVoice() {
  const voices = synth?.getVoices() || [];
  const preferred = [
    'Google US English', 'Google UK English Female',
    'Samantha', 'Karen', 'Daniel', 'Microsoft Aria Online',
    'Microsoft Jenny Online', 'Microsoft Zira'
  ];
  for (const name of preferred) {
    const v = voices.find(vv => vv.name === name);
    if (v) return v;
  }
  return voices.find(v => v.lang?.startsWith('en')) || null;
}

let socket = null;

export const RealtimeChatModal = ({ partner, onClose }) => {
  const { user } = useAuth();
  const [messages, setMessages]       = useState([]);
  const [inputText, setInputText]     = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [isTyping, setIsTyping]       = useState(false);
  const [loading, setLoading]         = useState(true);
  const [sending, setSending]         = useState(false);

  // ── Voice state ─────────────────────────────────────────────────────────
  const [isListening, setIsListening]     = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [isSpeaking, setIsSpeaking]       = useState(false);
  const [autoVoice, setAutoVoice]         = useState(true);
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const [micError, setMicError]           = useState('');

  const recognitionRef = useRef(null);
  const chatEndRef     = useRef(null);
  const fileRef        = useRef(null);
  const typingTimerRef = useRef(null);

  const conversationId = [user?.id, partner?.id].sort().join('_');

  // ── Socket.IO ────────────────────────────────────────────────────────────
  useEffect(() => {
    socket = io('http://localhost:5000');
    socket.emit('join_room', conversationId);

    socket.on('receive_message', (newMsg) => {
      setMessages(prev => [...prev, newMsg]);
      // Speak incoming message from the partner (not your own echo)
      if (autoVoice && newMsg.senderId !== user?.id) {
        setTimeout(() => speakMsg(newMsg.text, newMsg.id), 300);
      }
    });

    socket.on('typing_status', (data) => {
      if (data.userId !== user?.id) setIsTyping(data.isTyping);
    });

    loadHistory();
    return () => { synth?.cancel(); socket?.disconnect(); };
  }, [conversationId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // ── Load message history ─────────────────────────────────────────────────
  const loadHistory = async () => {
    try {
      const data = await messageService.getMessages(conversationId);
      setMessages(data.messages || []);
    } catch (err) {
      console.error('Chat history error:', err);
    } finally {
      setLoading(false);
    }
  };

  // ── TTS helper ───────────────────────────────────────────────────────────
  const speakMsg = useCallback((text, msgId) => {
    if (!synth || !text?.trim()) return;
    synth.cancel();
    const clean = cleanForTTS(text);
    if (!clean) return;
    const utter = new SpeechSynthesisUtterance(clean);
    utter.rate = 0.93; utter.pitch = 1.05; utter.volume = 1;
    const voice = getBestVoice();
    if (voice) utter.voice = voice;
    utter.onstart = () => { setIsSpeaking(true); setSpeakingMsgId(msgId || null); };
    utter.onend   = () => { setIsSpeaking(false); setSpeakingMsgId(null); };
    utter.onerror = () => { setIsSpeaking(false); setSpeakingMsgId(null); };
    synth.speak(utter);
  }, []);

  const stopSpeaking = () => { synth?.cancel(); setIsSpeaking(false); setSpeakingMsgId(null); };

  // ── Send message ─────────────────────────────────────────────────────────
  const handleSend = async (e, overrideText) => {
    e?.preventDefault();
    const text = (overrideText !== undefined ? overrideText : inputText).trim();
    if (!text && !selectedImage) return;

    setSending(true);
    const payload = {
      conversationId,
      senderId:   user?.id,
      senderName: user?.name,
      receiverId: partner?.id,
      text,
      imageUrl:   selectedImage || '',
      status:     'Delivered',
      timestamp:  new Date().toISOString()
    };

    try {
      const res = await messageService.sendMessage(payload);
      if (socket) socket.emit('send_message', res.message || payload);
      setInputText('');
      setVoiceTranscript('');
      setSelectedImage(null);
    } catch (err) {
      console.error('Send error:', err);
    } finally {
      setSending(false);
    }
  };

  const voiceTranscriptRef = useRef('');
  const handleSendRef = useRef(handleSend);

  useEffect(() => {
    handleSendRef.current = handleSend;
  }, [handleSend]);

  // ── Voice Recognition ─────────────────────────────────────────────────────
  const startListening = useCallback(() => {
    if (!SR) { setMicError('Voice not supported in this browser. Use Chrome.'); return; }
    setMicError('');
    stopSpeaking();
    const rec = new SR();
    rec.continuous = false;
    rec.interimResults = true;
    rec.lang = 'en-US';

    voiceTranscriptRef.current = '';

    rec.onstart  = () => {
      setIsListening(true);
      setVoiceTranscript('');
      voiceTranscriptRef.current = '';
    };
    rec.onresult = (e) => {
      const t = Array.from(e.results).map(r => r[0].transcript).join('');
      setVoiceTranscript(t);
      setInputText(t);
      voiceTranscriptRef.current = t;
    };
    rec.onerror  = (e) => { setMicError(`Mic error: ${e.error}`); setIsListening(false); };
    rec.onend    = () => {
      setIsListening(false);
      const textToSend = voiceTranscriptRef.current.trim();
      if (textToSend && handleSendRef.current) {
        handleSendRef.current(null, textToSend);
        voiceTranscriptRef.current = '';
      }
    };
    recognitionRef.current = rec;
    rec.start();
  }, []);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  const handleMicClick = () => {
    if (isListening) {
      stopListening();
      if (inputText.trim()) setTimeout(() => handleSend(null, inputText.trim()), 150);
    } else {
      startListening();
    }
  };

  // ── Image upload ─────────────────────────────────────────────────────────
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setSelectedImage(reader.result);
    reader.readAsDataURL(file);
  };

  // ── Typing emit ──────────────────────────────────────────────────────────
  const handleInputChange = (e) => {
    setInputText(e.target.value);
    if (socket) {
      socket.emit('typing_start', { conversationId, userId: user?.id });
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = setTimeout(() => {
        socket.emit('typing_stop', { conversationId, userId: user?.id });
      }, 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 rounded-3xl border border-slate-800 max-w-2xl w-full h-[680px] flex flex-col shadow-2xl overflow-hidden">

        {/* ── Header ── */}
        <div className="px-5 py-3.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={partner?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(partner?.name || 'C')}&background=f59e0b&color=fff`}
                alt={partner?.name}
                className="w-10 h-10 rounded-xl object-cover border border-amber-500/40"
              />
              <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-slate-950" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">{partner?.name}</h3>
              <p className="text-[11px] text-emerald-400 font-semibold">
                {isSpeaking ? '🔊 Speaking...' : partner?.availabilityStatus || 'Online · Direct Chat'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Stop speaking */}
            {isSpeaking && (
              <button onClick={stopSpeaking} className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30 hover:bg-amber-500/30 transition-all animate-pulse">
                <StopCircle className="w-3.5 h-3.5" /> Stop
              </button>
            )}
            {/* Auto-voice toggle */}
            <button
              onClick={() => { if (autoVoice) stopSpeaking(); setAutoVoice(v => !v); }}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                autoVoice
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/30 hover:bg-amber-500/30'
                  : 'bg-slate-800 text-slate-500 border-slate-700 hover:text-slate-200'
              }`}
              title={autoVoice ? 'Read messages aloud (on)' : 'Read messages aloud (off)'}
            >
              {autoVoice ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{autoVoice ? 'Voice' : 'Muted'}</span>
            </button>
            {/* Close */}
            <button onClick={() => { stopSpeaking(); onClose(); }} className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ── Message Feed ── */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {loading ? (
            <div className="flex items-center justify-center h-full gap-2 text-slate-400 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" /> Loading messages...
            </div>
          ) : messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-slate-500 text-sm text-center px-8">
              No messages yet. Say hello to {partner?.name?.split(' ')[0]}!
            </div>
          ) : (
            messages.map((msg) => {
              const isMe = msg.senderId === user?.id;
              return (
                <div key={msg.id || msg.timestamp} className={`flex gap-2 max-w-md group ${isMe ? 'ml-auto flex-row-reverse' : ''}`}>
                  <div className={`px-4 py-3 rounded-2xl text-xs leading-relaxed relative ${
                    isMe
                      ? 'bg-amber-500 text-slate-950 font-medium rounded-tr-none'
                      : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-tl-none'
                  }`}>
                    {msg.imageUrl && (
                      <img src={msg.imageUrl} alt="Shared" className="max-w-[200px] rounded-xl mb-2 border border-slate-700" />
                    )}
                    <p>{msg.text}</p>
                    <div className={`flex items-center justify-end gap-1.5 text-[10px] mt-1.5 ${isMe ? 'text-amber-900' : 'text-slate-500'}`}>
                      <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      {isMe && (msg.status === 'Read'
                        ? <CheckCheck className="w-3.5 h-3.5 text-blue-800" />
                        : <Check className="w-3.5 h-3.5" />
                      )}
                      {/* Manual read-aloud button */}
                      {!isMe && (
                        <button
                          onClick={() => speakMsg(msg.text, msg.id)}
                          className={`ml-1 opacity-0 group-hover:opacity-100 transition-opacity ${speakingMsgId === msg.id ? 'opacity-100 text-amber-400' : ''}`}
                          title="Read aloud"
                        >
                          {speakingMsgId === msg.id
                            ? <Waves className="w-3 h-3 animate-pulse text-amber-400" />
                            : <Volume2 className="w-3 h-3" />
                          }
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {/* Partner typing indicator */}
          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-amber-300 italic font-medium">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              {partner?.name?.split(' ')[0]} is typing...
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* ── Image Preview ── */}
        {selectedImage && (
          <div className="px-5 py-2 bg-slate-950 border-t border-slate-800 flex items-center gap-3 flex-shrink-0">
            <img src={selectedImage} alt="Attachment" className="w-10 h-10 rounded-lg object-cover border border-amber-400" />
            <span className="text-xs text-slate-300 flex-1">Image ready to send</span>
            <button onClick={() => setSelectedImage(null)} className="text-rose-400 hover:text-rose-300">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ── Voice Listening Banner ── */}
        {isListening && (
          <div className="px-5 py-2.5 bg-amber-500/10 border-t border-amber-500/20 flex items-center gap-2 flex-shrink-0 animate-pulse">
            <span className="w-2 h-2 bg-amber-400 rounded-full animate-ping flex-shrink-0" />
            <span className="text-xs text-amber-300 font-semibold flex-1 italic truncate">
              {voiceTranscript ? `"${voiceTranscript}"` : 'Listening... speak your message now.'}
            </span>
            <span className="text-[10px] text-amber-400 font-bold bg-amber-500/20 px-2.5 py-1 rounded-xl border border-amber-500/30 flex-shrink-0">
              ⚡ Auto-submits when speech stops
            </span>
          </div>
        )}

        {/* ── Mic error ── */}
        {micError && (
          <p className="px-5 py-1 text-[11px] text-rose-400 bg-slate-950 border-t border-slate-800 flex-shrink-0">{micError}</p>
        )}

        {/* ── Input Bar ── */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex flex-col gap-2.5 flex-shrink-0">

          {/* Prominent Voice Button — matches AI Assistant style */}
          <button
            type="button"
            onClick={handleMicClick}
            disabled={sending}
            className={`w-full flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-extrabold text-xs transition-all shadow-xl border ${
              isListening
                ? 'bg-gradient-to-r from-rose-600 to-red-500 text-white border-rose-400 shadow-rose-600/40 animate-pulse scale-105'
                : 'bg-gradient-to-r from-amber-500 via-orange-400 to-yellow-400 text-slate-950 border-amber-300 hover:scale-105 shadow-amber-500/30'
            }`}
            title={isListening ? 'Listening... Auto-submits when speech stops' : 'Tap to speak a message'}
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
                <span>Tap to Speak (Voice Message)</span>
                <Sparkles className="w-3.5 h-3.5 text-slate-950 opacity-80" />
              </>
            )}
          </button>

          {/* Text input row */}
          <form onSubmit={handleSend} className="flex items-center gap-2">
            {/* Image attach */}
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 transition-all flex-shrink-0"
              title="Attach image"
            >
              <ImageIcon className="w-4 h-4" />
            </button>

            {/* Text input */}
            <input
              type="text"
              value={inputText}
              onChange={handleInputChange}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend(e)}
              placeholder={isListening ? '🎙 Listening...' : 'Or type a message here...'}
              disabled={sending}
              className="flex-1 bg-slate-900 text-white text-xs rounded-xl px-4 py-3 border border-slate-800 focus:outline-none focus:border-amber-500 placeholder-slate-500"
            />

            {/* Send */}
            <button
              type="submit"
              disabled={sending || (!inputText.trim() && !selectedImage)}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold p-3 rounded-xl disabled:opacity-50 transition-all flex-shrink-0"
            >
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
