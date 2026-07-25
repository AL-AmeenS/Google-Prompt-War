import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { educationService } from '../services/recoveryService';
import { useVoice } from '../context/VoiceContext';
import { BookOpen, Sparkles, Clock, HelpCircle, Volume2, VolumeX, CheckCircle, ArrowRight, PlayCircle } from 'lucide-react';

export const EducationPage = () => {
  const [resources, setResources] = useState([]);
  const [activeLesson, setActiveLesson] = useState(null);
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizScore, setQuizScore] = useState(null);

  const { speakText, stopSpeaking, isSpeaking } = useVoice();

  useEffect(() => {
    loadEducation();
  }, []);

  const loadEducation = async () => {
    try {
      const data = await educationService.getResources();
      setResources(data.resources || []);
      if (data.resources?.length > 0) {
        setActiveLesson(data.resources[0]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setLoading(true);
    try {
      const data = await educationService.generateLesson(topic);
      if (data.resource) {
        setResources((prev) => [data.resource, ...prev]);
        setActiveLesson(data.resource);
        setTopic('');
        setQuizScore(null);
        setShowQuiz(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleAudioGuide = () => {
    if (isSpeaking) {
      stopSpeaking();
    } else if (activeLesson) {
      speakText(`${activeLesson.title}. ${activeLesson.summary}. ${activeLesson.content.replace(/#/g, '')}`);
    }
  };

  return (
    <div className="p-6 lg:p-10 space-y-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 p-6 rounded-3xl border border-slate-800">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
            <BookOpen className="w-8 h-8 text-teal-400" /> Educational Recovery Hub
          </h1>
          <p className="text-sm text-slate-400 mt-1">Neuroscience-backed recovery lessons, CRAFT caregiver guides, and Gemini AI interactive lesson generation.</p>
        </div>

        {/* Generate Custom Lesson Form */}
        <form onSubmit={handleGenerate} className="flex items-center gap-2">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. Managing Work Stress Triggers"
            className="bg-slate-950 text-white text-xs rounded-xl px-4 py-3 border border-slate-800 focus:outline-none focus:border-teal-500 w-64"
          />
          <button
            type="submit"
            disabled={loading || !topic.trim()}
            className="flex items-center gap-1.5 bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 font-bold px-5 py-3 rounded-xl text-xs shadow-lg shadow-teal-500/20 shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>{loading ? 'Generating...' : 'Create AI Lesson'}</span>
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Resource Sidebar List */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Available Recovery Lessons ({resources.length})</h3>
          {resources.map((item) => (
            <div
              key={item.id}
              onClick={() => { setActiveLesson(item); setQuizScore(null); setShowQuiz(false); stopSpeaking(); }}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                activeLesson?.id === item.id
                  ? 'bg-teal-500/15 border-teal-500/40 text-white shadow-lg'
                  : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-bold text-teal-400 uppercase tracking-wider mb-1">
                <span>{item.category}</span>
                <span className="flex items-center gap-1 text-slate-400">
                  <Clock className="w-3 h-3" /> {item.readTimeMinutes} mins
                </span>
              </div>
              <h4 className="font-bold text-sm text-white">{item.title}</h4>
              <p className="text-xs text-slate-400 mt-1 line-clamp-2">{item.summary}</p>
            </div>
          ))}
        </div>

        {/* Main Active Lesson Display & Quiz Reader */}
        <div className="lg:col-span-2 bg-slate-900/90 p-8 rounded-3xl border border-slate-800 space-y-6 shadow-xl">
          {activeLesson ? (
            <>
              <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="px-2.5 py-1 rounded-md bg-teal-500/20 text-teal-300 text-xs font-bold uppercase">
                    {activeLesson.category}
                  </span>
                  <h2 className="text-2xl font-extrabold text-white mt-1">{activeLesson.title}</h2>
                  <p className="text-xs text-slate-400">{activeLesson.summary}</p>
                </div>

                <button
                  onClick={toggleAudioGuide}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                    isSpeaking ? 'bg-teal-500 text-slate-950 animate-bounce' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  {isSpeaking ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  <span>{isSpeaking ? 'Mute AI Audio' : 'Listen to Audio Guide'}</span>
                </button>
              </div>

              {/* Lesson Content Markdown */}
              <div className="prose prose-invert max-w-none text-sm leading-relaxed space-y-4">
                <ReactMarkdown>{activeLesson.content}</ReactMarkdown>
              </div>

              {/* Interactive Knowledge Quiz Module */}
              {activeLesson.quiz && activeLesson.quiz.length > 0 && (
                <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4 mt-6">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-white text-base flex items-center gap-2">
                      <HelpCircle className="w-5 h-5 text-teal-400" /> Interactive Knowledge Check
                    </h4>
                    {quizScore !== null && (
                      <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                        <CheckCircle className="w-4 h-4" /> Score: {quizScore}% Correct!
                      </span>
                    )}
                  </div>

                  {!showQuiz ? (
                    <button
                      onClick={() => setShowQuiz(true)}
                      className="bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 text-xs font-bold px-4 py-2.5 rounded-xl border border-teal-500/40 transition-all"
                    >
                      Start 1-Minute Quiz
                    </button>
                  ) : (
                    <div className="space-y-4 pt-2">
                      {activeLesson.quiz.map((q, qIdx) => (
                        <div key={qIdx} className="space-y-2">
                          <p className="text-xs font-bold text-slate-200">{q.question}</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {q.options.map((opt, optIdx) => (
                              <button
                                key={optIdx}
                                onClick={() => setQuizScore(optIdx === q.correctAnswer ? 100 : 50)}
                                className={`text-left text-xs p-3 rounded-xl border transition-all ${
                                  quizScore === 100 && optIdx === q.correctAnswer
                                    ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 font-bold'
                                    : 'bg-slate-900 hover:bg-teal-500/20 text-slate-300 border-slate-800 hover:border-teal-500/40'
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <p className="text-slate-400 text-center py-12">Loading educational lessons...</p>
          )}
        </div>
      </div>
    </div>
  );
};
