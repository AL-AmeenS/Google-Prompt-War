import React, { useState, useEffect } from 'react';
import { journalService } from '../services/recoveryService';
import { useVoice } from '../context/VoiceContext';
import { BookMarked, Mic, MicOff, Image as ImageIcon, Sparkles, Calendar, Tag, Plus, CheckCircle, Heart } from 'lucide-react';

export const JournalPage = () => {
  const [entries, setEntries] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [entryType, setEntryType] = useState('text');
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(false);

  const { isListening, transcript, startListening, stopListening, setTranscript } = useVoice();

  useEffect(() => {
    loadJournal();
  }, []);

  useEffect(() => {
    if (transcript && entryType === 'voice') {
      setContent(transcript);
    }
  }, [transcript, entryType]);

  const loadJournal = async () => {
    try {
      const data = await journalService.getHistory();
      setEntries(data.entries || []);
    } catch (err) {
      console.error('Error fetching journal:', err);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSelectedImage(reader.result);
      reader.readAsDataURL(file);
      setEntryType('image');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content && !selectedImage) return;

    setLoading(true);
    try {
      await journalService.createEntry({
        title: title || (entryType === 'voice' ? 'Voice Reflection Journal' : entryType === 'image' ? 'Image Verification Journal' : 'Daily Recovery Entry'),
        content,
        entryType,
        imageBase64: selectedImage,
        tags: ['Recovery', 'Gemini Analyzed']
      });
      setTitle('');
      setContent('');
      setSelectedImage(null);
      setTranscript('');
      if (isListening) stopListening();
      loadJournal();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 lg:p-10 space-y-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
            <BookMarked className="w-8 h-8 text-teal-400" /> Multimodal Recovery Journal
          </h1>
          <p className="text-sm text-slate-400 mt-1">Record text, hands-free voice reflections, or image verifications. Google Gemini AI automatically analyzes sentiment and clinical insights.</p>
        </div>
      </div>

      {/* New Journal Entry Form */}
      <form onSubmit={handleSubmit} className="bg-slate-900/90 p-6 rounded-3xl border border-slate-800 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Reflection Title (e.g. Evening Craving Wave Managed Successfully)"
            className="w-full bg-slate-950 text-white font-bold text-base rounded-xl px-4 py-3 border border-slate-800 focus:outline-none focus:border-teal-500"
          />
        </div>

        <div className="relative">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={isListening ? "Listening to your voice reflection..." : "Write your recovery reflection or record your voice..."}
            rows="4"
            className="w-full bg-slate-950 text-white text-sm rounded-xl p-4 border border-slate-800 focus:outline-none focus:border-teal-500"
          />
          {isListening && (
            <span className="absolute top-3 right-3 text-xs text-rose-400 font-bold animate-pulse flex items-center gap-1">
              <Mic className="w-3.5 h-3.5" /> Recording Voice...
            </span>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (isListening) {
                  stopListening();
                } else {
                  setEntryType('voice');
                  startListening();
                }
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                isListening ? 'bg-rose-600 text-white animate-pulse' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-teal-400" />}
              <span>{isListening ? 'Stop Voice Recording' : 'Voice-to-Text Journal'}</span>
            </button>

            <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer transition-all">
              <ImageIcon className="w-4 h-4 text-teal-400" />
              <span>{selectedImage ? 'Image Attached ✓' : 'Attach Image'}</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
            </label>
          </div>

          <button
            type="submit"
            disabled={loading || (!content && !selectedImage)}
            className="flex items-center gap-2 bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 font-bold px-6 py-2.5 rounded-xl shadow-lg shadow-teal-500/20 text-xs"
          >
            <Sparkles className="w-4 h-4" />
            <span>{loading ? 'Analyzing with Gemini AI...' : 'Save & Generate Gemini Insights'}</span>
          </button>
        </div>
      </form>

      {/* Historical Journal Entries & Gemini Analysis Results */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-teal-400" /> Past Reflections & Gemini AI Analysis Results
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {entries.map((entry) => (
            <div key={entry.id} className="bg-slate-900/90 p-6 rounded-3xl border border-slate-800 space-y-4 shadow-xl hover:border-teal-500/30 transition-all">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-teal-400" />
                  {new Date(entry.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 text-[10px] font-bold uppercase border border-teal-500/30">
                  {entry.entryType} Entry
                </span>
              </div>

              <div>
                <h4 className="font-bold text-white text-base">{entry.title}</h4>
                <p className="text-xs text-slate-300 leading-relaxed mt-1">{entry.content}</p>
              </div>

              {/* Prominent Gemini AI Analysis Result Banner */}
              {entry.aiSummary && (
                <div className="bg-gradient-to-r from-teal-950 via-slate-950 to-slate-950 p-4 rounded-2xl border border-teal-500/30 text-xs text-teal-300 space-y-1">
                  <div className="flex items-center justify-between font-bold">
                    <span className="flex items-center gap-1.5 text-teal-400">
                      <Sparkles className="w-4 h-4" /> Gemini AI Clinical Reflection Result
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                      Sentiment: {(entry.sentimentScore * 100).toFixed(0)}% Positive Resilience
                    </span>
                  </div>
                  <p className="italic text-xs text-slate-200 leading-relaxed pt-1">{entry.aiSummary}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
