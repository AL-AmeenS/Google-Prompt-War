import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  Send, Mic, StopCircle, Image as ImageIcon, Sparkles,
  Volume2, VolumeX, Bot, User, X, Waves, Loader2
} from 'lucide-react';
import { useVoice } from '../../context/VoiceContext';
import { chatService } from '../../services/recoveryService';

export const ChatWindow = () => {
  const [messages, setMessages] = useState([
    {
      id: '1',
      role: 'model',
      content: 'Hello! I am **RecoveryAI**, your trauma-informed recovery coach powered by Google Gemini. You can talk to me via voice, type a message, or upload medication and journal photos for guidance. How are you feeling right now?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const fileRef = useRef(null);

  const {
    isListening, transcript, startListening, stopListening, setTranscript,
    speakIfAuto, speakText, isSpeaking, stopSpeaking,
    autoVoice, setAutoVoice
  } = useVoice();

  // Sync voice transcript to input box
  useEffect(() => {
    if (transcript) setInput(transcript);
  }, [transcript]);

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSelectedImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async (e, overrideText) => {
    e?.preventDefault();
    const text = (overrideText !== undefined ? overrideText : input).trim();
    if (!text && !selectedImage) return;

    const userMsg = {
      id: Date.now().toString(),
      role: 'user',
      content: text || '(Image uploaded)',
      image: selectedImage,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    const sentImage = selectedImage;
    setSelectedImage(null);
    if (isListening) stopListening();
    setTranscript('');
    setLoading(true);

    try {
      const response = await chatService.sendMessage(userMsg.content, messages, sentImage);
      const aiReply = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: response.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiReply]);
      // ── Always auto-speak every AI reply ──────────────────────────────────
      speakIfAuto(response.reply);
    } catch (err) {
      const errMsg = { id: (Date.now() + 2).toString(), role: 'model', content: "I'm sorry, I had trouble connecting. Please try again.", timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
      setMessages(prev => [...prev, errMsg]);
      speakIfAuto(errMsg.content);
    } finally {
      setLoading(false);
    }
  };

  const handleMicClick = () => {
    if (isListening) {
      stopListening();
    } else {
      stopSpeaking();
      startListening((finalText) => {
        if (finalText?.trim()) {
          handleSend(null, finalText.trim());
        }
      });
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-slate-900/90 rounded-3xl border border-slate-800 shadow-2xl overflow-hidden">
      {/* ── Chat Header ── */}
      <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-teal-500/20">
              <Bot className="w-6 h-6 text-slate-950" />
            </div>
            {isSpeaking && (
              <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-amber-400 border-2 border-slate-950 animate-pulse" />
            )}
          </div>
          <div>
            <h3 className="font-bold text-white flex items-center gap-2">
              Gemini Recovery Coach
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30">
                Voice + Text
              </span>
            </h3>
            <p className="text-xs text-slate-400">Zero-judgment trauma-informed AI companion</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          {/* Speaking indicator + stop */}
          {isSpeaking && (
            <button
              onClick={stopSpeaking}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30 hover:bg-amber-500/30 transition-all animate-pulse"
            >
              <StopCircle className="w-3.5 h-3.5" /> Stop
            </button>
          )}
          {/* Auto-voice toggle */}
          <button
            onClick={() => { if (autoVoice) stopSpeaking(); setAutoVoice(v => !v); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
              autoVoice
                ? 'bg-teal-500/20 text-teal-300 border-teal-500/40 hover:bg-teal-500/30'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
            title={autoVoice ? 'Auto-voice ON' : 'Auto-voice OFF'}
          >
            {autoVoice ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{autoVoice ? 'Voice On' : 'Voice Off'}</span>
          </button>
        </div>
      </div>

      {/* ── Message List ── */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-3 max-w-3xl ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
              msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-teal-500/20 text-teal-400 border border-teal-500/30'
            }`}>
              {msg.role === 'user' ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
            </div>

            <div className={`relative p-4 rounded-2xl text-sm leading-relaxed group ${
              msg.role === 'user'
                ? 'bg-indigo-600 text-white rounded-tr-none'
                : 'bg-slate-950 text-slate-200 border border-slate-800 rounded-tl-none'
            }`}>
              {msg.image && (
                <img src={msg.image} alt="Uploaded" className="max-w-xs rounded-xl mb-3 border border-slate-700" />
              )}
              <div className="prose prose-invert max-w-none text-sm">
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              </div>
              <div className="flex items-center justify-between mt-2 gap-2">
                <span className="text-[10px] text-slate-500">{msg.timestamp}</span>
                {msg.role === 'model' && (
                  <button
                    onClick={() => speakText(msg.content, true)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-600 hover:text-teal-400"
                    title="Read this message aloud"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Loading / speaking indicator */}
        {loading && (
          <div className="flex items-center gap-3 bg-slate-950 px-4 py-3 rounded-2xl border border-slate-800 max-w-xs">
            <Loader2 className="w-4 h-4 text-teal-400 animate-spin" />
            <span className="text-xs text-teal-300 font-medium">Gemini AI is thinking...</span>
          </div>
        )}
        {isSpeaking && !loading && (
          <div className="flex items-center gap-2 text-xs text-amber-300 font-semibold">
            <Waves className="w-4 h-4 animate-pulse" />
            Speaking response aloud...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* ── Image Attachment Preview ── */}
      {selectedImage && (
        <div className="px-6 py-2 bg-slate-950 border-t border-slate-800 flex items-center gap-3">
          <div className="relative">
            <img src={selectedImage} alt="Attachment" className="w-12 h-12 rounded-lg object-cover border border-teal-500" />
            <button onClick={() => setSelectedImage(null)} className="absolute -top-1 -right-1 bg-rose-600 text-white rounded-full p-0.5">
              <X className="w-3 h-3" />
            </button>
          </div>
          <span className="text-xs text-slate-300">Image attached for Gemini analysis</span>
        </div>
      )}

      {/* ── Voice Listening Banner ── */}
      {isListening && (
        <div className="px-6 py-2.5 bg-teal-500/10 border-t border-teal-500/20 flex items-center gap-2 animate-pulse">
          <span className="w-2 h-2 bg-teal-400 rounded-full animate-ping flex-shrink-0" />
          <span className="text-xs text-teal-300 font-semibold flex-1 truncate italic">
            {input ? `"${input}"` : 'Listening... speak your question now.'}
          </span>
          <span className="text-[10px] text-teal-400 font-bold bg-teal-500/20 px-2.5 py-1 rounded-xl border border-teal-500/30 flex-shrink-0">
            ⚡ Auto-submits when you stop speaking
          </span>
        </div>
      )}

      {/* ── Input Box ── */}
      <form onSubmit={handleSend} className="p-4 bg-slate-950 border-t border-slate-800 flex items-center gap-3">
        {/* Image upload */}
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer transition-all"
          title="Attach image"
        >
          <ImageIcon className="w-5 h-5 text-teal-400" />
        </button>

        {/* Mic button */}
        <button
          type="button"
          onClick={handleMicClick}
          disabled={loading}
          className={`p-2.5 rounded-xl transition-all ${
            isListening
              ? 'bg-rose-600 text-white animate-pulse shadow-lg shadow-rose-600/40 scale-110'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
          }`}
          title={isListening ? 'Stop & Send Voice' : 'Speak to AI'}
        >
          {isListening ? <StopCircle className="w-5 h-5" /> : <Mic className="w-5 h-5 text-teal-400" />}
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend(e)}
          placeholder={isListening ? 'Listening... speak now.' : 'Type or speak your message...'}
          disabled={loading}
          className="flex-1 bg-slate-900 text-white text-sm rounded-xl px-4 py-3 border border-slate-800 focus:outline-none focus:border-teal-500"
        />

        <button
          type="submit"
          disabled={loading || (!input.trim() && !selectedImage)}
          className="bg-teal-500 hover:bg-teal-400 disabled:opacity-50 text-slate-950 font-bold p-3 rounded-xl transition-all"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
        </button>
      </form>
    </div>
  );
};
