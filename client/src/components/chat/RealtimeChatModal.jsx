import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../../context/AuthContext';
import { useVoice } from '../../context/VoiceContext';
import { messageService } from '../../services/recoveryService';
import { Send, Mic, MicOff, Image as ImageIcon, X, Check, CheckCheck, User, ShieldCheck, Volume2 } from 'lucide-react';

let socket = null;

export const RealtimeChatModal = ({ partner, onClose }) => {
  const { user } = useAuth();
  const { isListening, transcript, startListening, stopListening, setTranscript } = useVoice();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const chatEndRef = useRef(null);

  const conversationId = [user?.id, partner?.id].sort().join('_');

  useEffect(() => {
    // Initialize Socket.IO connection
    socket = io('http://localhost:5000');

    socket.emit('join_room', conversationId);

    socket.on('receive_message', (newMsg) => {
      setMessages((prev) => [...prev, newMsg]);
    });

    socket.on('typing_status', (data) => {
      if (data.userId !== user?.id) {
        setIsTyping(data.isTyping);
      }
    });

    loadMessageHistory();

    return () => {
      if (socket) socket.disconnect();
    };
  }, [conversationId]);

  useEffect(() => {
    if (transcript) setInputText(transcript);
  }, [transcript]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const loadMessageHistory = async () => {
    try {
      const data = await messageService.getMessages(conversationId);
      setMessages(data.messages || []);
    } catch (err) {
      console.error('Error fetching chat messages:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSelectedImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!inputText.trim() && !selectedImage) return;

    const msgPayload = {
      conversationId,
      senderId: user?.id,
      senderName: user?.name,
      receiverId: partner?.id,
      text: inputText,
      imageUrl: selectedImage || '',
      status: 'Delivered',
      timestamp: new Date().toISOString()
    };

    try {
      const res = await messageService.sendMessage(msgPayload);
      if (socket) {
        socket.emit('send_message', res.message || msgPayload);
      }
      setInputText('');
      setSelectedImage(null);
      setTranscript('');
      if (isListening) stopListening();
    } catch (err) {
      console.error(err);
    }
  };

  const handleInputChange = (e) => {
    setInputText(e.target.value);
    if (socket) {
      socket.emit('typing_start', { conversationId, userId: user?.id });
      setTimeout(() => {
        socket.emit('typing_stop', { conversationId, userId: user?.id });
      }, 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 rounded-3xl border border-slate-800 max-w-2xl w-full h-[650px] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Chat Header */}
        <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img src={partner?.avatar} alt={partner?.name} className="w-10 h-10 rounded-xl object-cover border border-amber-500/40" />
              <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-slate-950" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">{partner?.name}</h3>
              <p className="text-xs text-emerald-400 font-semibold">{partner?.availabilityStatus || 'Online • Direct Chat'}</p>
            </div>
          </div>

          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Message Feed */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {loading ? (
            <p className="text-xs text-slate-400 text-center py-8">Loading message history...</p>
          ) : messages.map((msg) => {
            const isMe = msg.senderId === user?.id;
            return (
              <div key={msg.id} className={`flex gap-3 max-w-md ${isMe ? 'ml-auto flex-row-reverse' : ''}`}>
                <div className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                  isMe ? 'bg-amber-500 text-slate-950 font-medium rounded-tr-none' : 'bg-slate-950 text-slate-200 border border-slate-800 rounded-tl-none'
                }`}>
                  {msg.imageUrl && (
                    <img src={msg.imageUrl} alt="Shared" className="max-w-xs rounded-xl mb-2 border border-slate-800" />
                  )}
                  <p>{msg.text}</p>

                  <div className={`flex items-center justify-end gap-1 text-[10px] mt-1.5 ${isMe ? 'text-slate-900 font-semibold' : 'text-slate-400'}`}>
                    <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    {isMe && (
                      msg.status === 'Read' ? <CheckCheck className="w-3.5 h-3.5 text-blue-900" /> : <Check className="w-3.5 h-3.5" />
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="text-xs text-amber-300 italic font-medium flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              <span>{partner?.name} is typing...</span>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Image Attachment Preview */}
        {selectedImage && (
          <div className="px-6 py-2 bg-slate-950 border-t border-slate-800 flex items-center gap-3">
            <img src={selectedImage} alt="Attachment" className="w-10 h-10 rounded-lg object-cover border border-amber-400" />
            <span className="text-xs text-slate-300 flex-1">Image attached for chat</span>
            <button onClick={() => setSelectedImage(null)} className="text-rose-400">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Input Bar */}
        <form onSubmit={handleSend} className="p-4 bg-slate-950 border-t border-slate-800 flex items-center gap-2">
          <label className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 cursor-pointer">
            <ImageIcon className="w-4 h-4" />
            <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
          </label>

          <button
            type="button"
            onClick={isListening ? stopListening : startListening}
            className={`p-2.5 rounded-xl ${isListening ? 'bg-rose-600 text-white animate-pulse' : 'bg-slate-800 text-slate-300'}`}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-amber-400" />}
          </button>

          <input
            type="text"
            value={inputText}
            onChange={handleInputChange}
            placeholder={isListening ? "Listening to your voice..." : "Type text message..."}
            className="flex-1 bg-slate-900 text-white text-xs rounded-xl px-4 py-3 border border-slate-800 focus:outline-none focus:border-amber-400"
          />

          <button
            type="submit"
            disabled={!inputText.trim() && !selectedImage}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold p-3 rounded-xl disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
