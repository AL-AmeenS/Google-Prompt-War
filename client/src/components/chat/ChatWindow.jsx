import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Send, Mic, MicOff, Image as ImageIcon, Sparkles, Volume2, VolumeX, Bot, User, X } from 'lucide-react';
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

  const { isListening, transcript, startListening, stopListening, setTranscript, speakText, isSpeaking } = useVoice();

  useEffect(() => {
    if (transcript) {
      setInput(transcript);
    }
  }, [transcript]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!input.trim() && !selectedImage) return;

    const userMsg = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      image: selectedImage,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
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
      setMessages((prev) => [...prev, aiReply]);
      // Speak AI response if voice interaction was used
      speakText(response.reply);
    } catch (err) {
      console.error('Chat error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-slate-900/90 rounded-3xl border border-slate-800 shadow-2xl overflow-hidden">
      {/* Chat Header */}
      <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-teal-500/20">
            <Bot className="w-6 h-6 text-slate-950" />
          </div>
          <div>
            <h3 className="font-bold text-white flex items-center gap-2">
              Gemini Recovery Coach
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30">
                Multimodal Active
              </span>
            </h3>
            <p className="text-xs text-slate-400">Zero-judgment trauma-informed AI companion</p>
          </div>
        </div>

        <button
          onClick={() => speakText(messages[messages.length - 1]?.content || '')}
          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1.5 transition-all"
        >
          {isSpeaking ? <Volume2 className="w-4 h-4 text-teal-400 animate-bounce" /> : <VolumeX className="w-4 h-4" />}
          <span className="hidden sm:inline">{isSpeaking ? 'Speaking...' : 'Read Aloud'}</span>
        </button>
      </div>

      {/* Message List */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 max-w-3xl ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
              msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-teal-500/20 text-teal-400 border border-teal-500/30'
            }`}>
              {msg.role === 'user' ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
            </div>

            <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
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
              <span className="block text-[10px] text-slate-400 mt-2 text-right">{msg.timestamp}</span>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-3 bg-slate-950 p-4 rounded-2xl border border-slate-800 max-w-xs">
            <Sparkles className="w-4 h-4 text-teal-400 animate-spin" />
            <span className="text-xs text-teal-300 font-medium">Gemini AI is crafting response...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Selected Image Attachment Preview */}
      {selectedImage && (
        <div className="px-6 py-2 bg-slate-950 border-t border-slate-800 flex items-center gap-3">
          <div className="relative">
            <img src={selectedImage} alt="Attachment" className="w-12 h-12 rounded-lg object-cover border border-teal-500" />
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute -top-1 -right-1 bg-rose-600 text-white rounded-full p-0.5"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
          <span className="text-xs text-slate-300">Image attached for Gemini analysis</span>
        </div>
      )}

      {/* Input Box */}
      <form onSubmit={handleSend} className="p-4 bg-slate-950 border-t border-slate-800 flex items-center gap-3">
        <label className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer transition-all">
          <ImageIcon className="w-5 h-5 text-teal-400" />
          <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
        </label>

        <button
          type="button"
          onClick={isListening ? stopListening : startListening}
          className={`p-2.5 rounded-xl transition-all ${
            isListening
              ? 'bg-rose-600 text-white animate-pulse shadow-lg shadow-rose-600/50'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
          }`}
          title={isListening ? 'Stop Listening' : 'Speak to AI'}
        >
          {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 text-teal-400" />}
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isListening ? "Listening to your voice..." : "Type or speak your message..."}
          className="flex-1 bg-slate-900 text-white text-sm rounded-xl px-4 py-3 border border-slate-800 focus:outline-none focus:border-teal-500"
        />

        <button
          type="submit"
          disabled={loading || (!input.trim() && !selectedImage)}
          className="bg-teal-500 hover:bg-teal-400 disabled:opacity-50 text-slate-950 font-bold p-3 rounded-xl transition-all"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
};
