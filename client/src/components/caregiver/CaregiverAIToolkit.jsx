import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { caregiverAIService } from '../../services/recoveryService';
import {
  Sparkles, BarChart2, AlertTriangle, FileText, Trophy, Shield,
  Mail, ChevronDown, ChevronUp, Copy, CheckCircle, Loader2,
  TrendingUp, TrendingDown, Minus, Info
} from 'lucide-react';

// ─── Shared Helper: Tool Card Wrapper ─────────────────────────────────────────
const ToolCard = ({ id, icon: Icon, title, description, color, children, activeId, onToggle }) => {
  const isOpen = activeId === id;
  const colorMap = {
    indigo: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300',
    rose:   'border-rose-500/30 bg-rose-500/10 text-rose-300',
    amber:  'border-amber-500/30 bg-amber-500/10 text-amber-300',
    emerald:'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    purple: 'border-purple-500/30 bg-purple-500/10 text-purple-300',
    cyan:   'border-cyan-500/30 bg-cyan-500/10 text-cyan-300',
  };
  const c = colorMap[color] || colorMap.indigo;

  return (
    <div className={`bg-slate-900/90 rounded-3xl border ${isOpen ? c : 'border-slate-800'} overflow-hidden transition-all shadow-xl`}>
      <button
        onClick={() => onToggle(isOpen ? null : id)}
        className="w-full flex items-center justify-between px-6 py-4 group"
      >
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl border ${c}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div className="text-left">
            <h4 className="font-bold text-white text-sm">{title}</h4>
            <p className="text-[11px] text-slate-400">{description}</p>
          </div>
        </div>
        {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
      </button>
      {isOpen && <div className="px-6 pb-6 border-t border-slate-800/60 pt-5 space-y-4">{children}</div>}
    </div>
  );
};

// ─── Shared Helper: Copy to Clipboard Button ──────────────────────────────────
const CopyBtn = ({ text }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={handleCopy} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all">
      {copied ? <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
      <span>{copied ? 'Copied!' : 'Copy'}</span>
    </button>
  );
};

// ─── Shared Helper: AI Submit Button ─────────────────────────────────────────
const SubmitBtn = ({ loading, label, color = 'amber' }) => {
  const c = color === 'rose' ? 'from-rose-600 to-rose-500 shadow-rose-500/20' :
            color === 'emerald' ? 'from-emerald-600 to-emerald-500 shadow-emerald-500/20' :
            color === 'purple' ? 'from-purple-600 to-purple-500 shadow-purple-500/20' :
            color === 'cyan' ? 'from-cyan-600 to-cyan-500 shadow-cyan-500/20' :
            color === 'indigo' ? 'from-indigo-600 to-indigo-500 shadow-indigo-500/20' :
            'from-amber-500 to-amber-400 shadow-amber-500/20';
  return (
    <button type="submit" disabled={loading} className={`flex items-center gap-2 bg-gradient-to-r ${c} text-white font-bold px-5 py-2.5 rounded-xl text-xs shadow-lg disabled:opacity-60 transition-all`}>
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
      <span>{loading ? 'Generating with Gemini AI...' : label}</span>
    </button>
  );
};

// ─── Result Block ──────────────────────────────────────────────────────────────
const ResultBlock = ({ title, value, mono = false }) => (
  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1 text-xs">
    <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block">{title}</span>
    <p className={`text-slate-200 leading-relaxed ${mono ? 'font-mono whitespace-pre-wrap text-[11px]' : ''}`}>{value}</p>
  </div>
);

// ══════════════════════════════════════════════════════════════════════════════
export const CaregiverAIToolkit = ({ selectedPatient }) => {
  const [activeToolId, setActiveToolId] = useState(null);

  // ─── Tool 1: Daily Mood Summary ───────────────────────────────────────────
  const [moodReport, setMoodReport] = useState(null);
  const [moodLoading, setMoodLoading] = useState(false);

  const handleMoodSummary = async () => {
    if (!selectedPatient) return;
    setMoodLoading(true);
    try {
      const res = await caregiverAIService.moodSummary(selectedPatient.id, selectedPatient.name);
      setMoodReport(res.report);
    } catch (err) { console.error(err); }
    finally { setMoodLoading(false); }
  };

  // ─── Tool 2: Risk Escalation ──────────────────────────────────────────────
  const [riskIndicators, setRiskIndicators] = useState([]);
  const [riskPlan, setRiskPlan] = useState(null);
  const [riskLoading, setRiskLoading] = useState(false);
  const RISK_OPTIONS = ['Social isolation', 'Missed check-ins', 'High craving logs', 'Negative mood streak', 'Relapse mention', 'Missed medication', 'Sleep disruption', 'Social withdrawal'];

  const handleRiskEscalation = async (e) => {
    e.preventDefault();
    if (!selectedPatient || !riskIndicators.length) return;
    setRiskLoading(true);
    try {
      const res = await caregiverAIService.riskEscalation(selectedPatient.name, riskIndicators);
      setRiskPlan(res.plan);
    } catch (err) { console.error(err); }
    finally { setRiskLoading(false); }
  };

  // ─── Tool 3: Session Note ─────────────────────────────────────────────────
  const [sessionDetails, setSessionDetails] = useState('');
  const [sessionNote, setSessionNote] = useState(null);
  const [noteLoading, setNoteLoading] = useState(false);

  const handleSessionNote = async (e) => {
    e.preventDefault();
    if (!selectedPatient || !sessionDetails.trim()) return;
    setNoteLoading(true);
    try {
      const res = await caregiverAIService.sessionNote(selectedPatient.name, sessionDetails);
      setSessionNote(res.note);
    } catch (err) { console.error(err); }
    finally { setNoteLoading(false); }
  };

  // ─── Tool 4: Milestone Celebration ───────────────────────────────────────
  const [milestoneMsg, setMilestoneMsg] = useState(null);
  const [milestoneLoading, setMilestoneLoading] = useState(false);

  const handleMilestone = async () => {
    if (!selectedPatient) return;
    setMilestoneLoading(true);
    try {
      const res = await caregiverAIService.milestoneCelebration(selectedPatient.id, selectedPatient.name, selectedPatient.streakDays || 30);
      setMilestoneMsg(res.message);
    } catch (err) { console.error(err); }
    finally { setMilestoneLoading(false); }
  };

  // ─── Tool 5: Relapse Prevention Script ───────────────────────────────────
  const [triggerInput, setTriggerInput] = useState('');
  const [triggerList, setTriggerList] = useState([]);
  const [preventionScript, setPreventionScript] = useState(null);
  const [scriptLoading, setScriptLoading] = useState(false);

  const addTrigger = () => {
    if (triggerInput.trim()) { setTriggerList(p => [...p, triggerInput.trim()]); setTriggerInput(''); }
  };

  const handlePreventionScript = async (e) => {
    e.preventDefault();
    if (!selectedPatient || !triggerList.length) return;
    setScriptLoading(true);
    try {
      const res = await caregiverAIService.relapsePreventionScript(selectedPatient.name, triggerList);
      setPreventionScript(res.script);
    } catch (err) { console.error(err); }
    finally { setScriptLoading(false); }
  };

  // ─── Tool 6: Family Communication Letter ─────────────────────────────────
  const [progressUpdate, setProgressUpdate] = useState('');
  const [familyLetter, setFamilyLetter] = useState(null);
  const [letterLoading, setLetterLoading] = useState(false);

  const handleFamilyLetter = async (e) => {
    e.preventDefault();
    if (!selectedPatient || !progressUpdate.trim()) return;
    setLetterLoading(true);
    try {
      const res = await caregiverAIService.familyLetter(selectedPatient.name, progressUpdate, 'Your Caregiver');
      setFamilyLetter(res.letter);
    } catch (err) { console.error(err); }
    finally { setLetterLoading(false); }
  };

  if (!selectedPatient) {
    return (
      <div className="bg-slate-900/60 p-6 rounded-3xl border border-slate-800 text-center">
        <Info className="w-8 h-8 text-slate-600 mx-auto mb-2" />
        <p className="text-slate-400 text-sm">Select a patient from the list above to unlock the AI Toolkit.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 pb-1">
        <Sparkles className="w-5 h-5 text-amber-400" />
        <h3 className="text-lg font-extrabold text-white">Caregiver AI Toolkit</h3>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
          6 Tools for {selectedPatient.name.split(' ')[0]}
        </span>
      </div>

      {/* ── Tool 1: Daily Mood Summary Report ── */}
      <ToolCard id="mood" icon={BarChart2} title="Daily Mood & Wellbeing Summary" color="indigo"
        description="Gemini AI analyzes the last 7 mood logs and generates a clinical daily wellbeing report."
        activeId={activeToolId} onToggle={setActiveToolId}>
        <p className="text-xs text-slate-300">Click to generate a structured mood trend report for <strong className="text-indigo-300">{selectedPatient.name}</strong> based on their recent check-ins.</p>
        <button onClick={handleMoodSummary} disabled={moodLoading} className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs shadow-lg shadow-indigo-500/20 disabled:opacity-60">
          {moodLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          <span>{moodLoading ? 'Analyzing Mood Logs...' : 'Generate Daily Wellbeing Report'}</span>
        </button>

        {moodReport && (
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                {moodReport.overallMoodTrend === 'Improving' ? <TrendingUp className="w-4 h-4 text-emerald-400" /> :
                 moodReport.overallMoodTrend === 'Declining' ? <TrendingDown className="w-4 h-4 text-rose-400" /> :
                 <Minus className="w-4 h-4 text-amber-400" />}
                Trend: {moodReport.overallMoodTrend}
              </span>
              <div className="flex items-center gap-4 text-xs">
                <span className="text-slate-300">Avg Mood: <strong className="text-emerald-400">{moodReport.averageMoodScore}/10</strong></span>
                <span className="text-slate-300">Avg Craving: <strong className="text-rose-400">{moodReport.averageCravingLevel}/10</strong></span>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs space-y-1.5">
                <span className="font-bold text-emerald-400 block">✅ Positive Observations</span>
                {moodReport.positiveObservations?.map((o, i) => <p key={i} className="text-slate-300">• {o}</p>)}
              </div>
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs space-y-1.5">
                <span className="font-bold text-amber-400 block">⚠️ Areas of Concern</span>
                {moodReport.areasOfConcern?.map((c, i) => <p key={i} className="text-slate-300">• {c}</p>)}
              </div>
            </div>
            <ResultBlock title="Your Action Items This Week" value={moodReport.caregiverActionItems?.join('\n') || ''} />
            <ResultBlock title="Suggested Weekly Focus" value={moodReport.suggestedWeeklyFocus} />
          </div>
        )}
      </ToolCard>

      {/* ── Tool 2: Risk Escalation Advisor ── */}
      <ToolCard id="risk" icon={AlertTriangle} title="Risk Escalation Advisor" color="rose"
        description="Select observed risk indicators → Gemini generates an escalation plan with communication scripts."
        activeId={activeToolId} onToggle={setActiveToolId}>
        <form onSubmit={handleRiskEscalation} className="space-y-3">
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-2">Select Observed Risk Indicators for {selectedPatient.name}</label>
            <div className="flex flex-wrap gap-2">
              {RISK_OPTIONS.map((opt) => (
                <button type="button" key={opt}
                  onClick={() => setRiskIndicators(p => p.includes(opt) ? p.filter(x => x !== opt) : [...p, opt])}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${riskIndicators.includes(opt) ? 'bg-rose-500/30 text-rose-200 border-rose-500/60' : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-rose-500/40'}`}>
                  {opt}
                </button>
              ))}
            </div>
          </div>
          {riskIndicators.length > 0 && <p className="text-xs text-rose-300 font-semibold">{riskIndicators.length} indicators selected</p>}
          <SubmitBtn loading={riskLoading} label="Generate Risk Escalation Plan" color="rose" />
        </form>

        {riskPlan && (
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <span className={`px-3 py-1 rounded-full text-xs font-black uppercase ${riskPlan.riskLevel === 'High' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'}`}>
                ⚠ {riskPlan.riskLevel} Risk Level
              </span>
              <CopyBtn text={riskPlan.communicationScript} />
            </div>
            <ResultBlock title="Urgency Statement" value={riskPlan.urgencyStatement} />
            <div className="bg-slate-950 p-3.5 rounded-xl border border-rose-500/30 text-xs space-y-1.5">
              <span className="font-bold text-rose-400 block">💬 Ready-to-Use Communication Script</span>
              <p className="text-slate-200 italic">"{riskPlan.communicationScript}"</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <span className="font-bold text-amber-400 block">⚡ Immediate Actions</span>
                {riskPlan.immediateActions?.map((a, i) => <p key={i} className="text-slate-300">• {a}</p>)}
              </div>
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <span className="font-bold text-indigo-400 block">🛡 Safety Net Steps</span>
                {riskPlan.safetyNetActivation?.map((s, i) => <p key={i} className="text-slate-300">• {s}</p>)}
              </div>
            </div>
            <ResultBlock title="When to Call a Professional" value={riskPlan.whenToCallProfessional} />
          </div>
        )}
      </ToolCard>

      {/* ── Tool 3: Clinical Session Note ── */}
      <ToolCard id="note" icon={FileText} title="Clinical Session Note Generator" color="amber"
        description="Describe the session → Gemini formats a structured SOAP-style clinical note for your records."
        activeId={activeToolId} onToggle={setActiveToolId}>
        <form onSubmit={handleSessionNote} className="space-y-3">
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Session Details for {selectedPatient.name}</label>
            <textarea
              value={sessionDetails}
              onChange={(e) => setSessionDetails(e.target.value)}
              placeholder="e.g., Patient reported elevated anxiety after work today. We did 5 minutes of box breathing together. Mood improved from 4/10 to 7/10. Patient agreed to log journal entry tonight..."
              rows={3}
              className="w-full bg-slate-950 text-white text-xs rounded-xl p-3 border border-slate-800 focus:outline-none focus:border-amber-500"
            />
          </div>
          <SubmitBtn loading={noteLoading} label="Generate Clinical Session Note" color="amber" />
        </form>

        {sessionNote && (
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-400">📋 Session Note — {sessionNote.sessionDate} | {sessionNote.sessionType}</span>
              <CopyBtn text={JSON.stringify(sessionNote, null, 2)} />
            </div>
            <ResultBlock title="Chief Presentation" value={sessionNote.chiefPresentation} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <span className="font-bold text-teal-400 block">Behavioral Observations</span>
                {sessionNote.behavioralObservations?.map((o, i) => <p key={i} className="text-slate-300">• {o}</p>)}
              </div>
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <span className="font-bold text-teal-400 block">Interventions Applied</span>
                {sessionNote.interventionsApplied?.map((iv, i) => <p key={i} className="text-slate-300">• {iv}</p>)}
              </div>
            </div>
            <ResultBlock title="Patient Response" value={sessionNote.patientResponse} />
            <ResultBlock title="Plan for Next Session" value={sessionNote.planForNextSession} />
            <ResultBlock title="Clinical Risk Assessment Note" value={sessionNote.riskAssessmentNote} />
          </div>
        )}
      </ToolCard>

      {/* ── Tool 4: Milestone Celebration ── */}
      <ToolCard id="milestone" icon={Trophy} title="Recovery Milestone Celebration Message" color="emerald"
        description="Auto-generates a warm, personalized celebration message for sobriety milestones (30, 60, 90 days+)."
        activeId={activeToolId} onToggle={setActiveToolId}>
        <div className="bg-slate-950 p-4 rounded-2xl border border-emerald-500/30 text-xs flex items-center justify-between">
          <div>
            <p className="font-bold text-white">{selectedPatient.name}</p>
            <p className="text-emerald-400 font-bold text-base mt-0.5">{selectedPatient.streakDays || 30} Days Sobriety Streak 🎉</p>
          </div>
          <button onClick={handleMilestone} disabled={milestoneLoading} className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs shadow-lg shadow-emerald-500/20 disabled:opacity-60">
            {milestoneLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trophy className="w-4 h-4" />}
            <span>{milestoneLoading ? 'Generating...' : 'Generate Celebration Message'}</span>
          </button>
        </div>

        {milestoneMsg && (
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-400">🏆 {milestoneMsg.subject}</span>
              <CopyBtn text={`${milestoneMsg.subject}\n\n${milestoneMsg.celebrationMessage}\n\n"${milestoneMsg.motivationalQuote}"\n\nChallenge for next week: ${milestoneMsg.challengeForNextWeek}`} />
            </div>
            <div className="bg-slate-950 p-4 rounded-2xl border border-emerald-500/30 text-xs text-slate-200 leading-relaxed italic">
              {milestoneMsg.celebrationMessage}
            </div>
            <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 text-xs">
              <span className="text-amber-300 font-bold block mb-1">💬 Motivational Quote</span>
              <p className="text-slate-300 italic">"{milestoneMsg.motivationalQuote}"</p>
            </div>
            <ResultBlock title="Next Milestone to Work Towards" value={milestoneMsg.nextMilestone} />
            <ResultBlock title="Challenge for Next Week" value={milestoneMsg.challengeForNextWeek} />
          </div>
        )}
      </ToolCard>

      {/* ── Tool 5: Relapse Prevention Script ── */}
      <ToolCard id="prevention" icon={Shield} title="Personalized Relapse Prevention Script" color="purple"
        description="Enter the patient's known personal triggers → Gemini creates a tailored 3-step coping script."
        activeId={activeToolId} onToggle={setActiveToolId}>
        <form onSubmit={handlePreventionScript} className="space-y-3">
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Add {selectedPatient.name.split(' ')[0]}'s Known Personal Triggers</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={triggerInput}
                onChange={(e) => setTriggerInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTrigger())}
                placeholder="e.g. Evening loneliness, Work stress..."
                className="flex-1 bg-slate-950 text-white text-xs rounded-xl px-4 py-2.5 border border-slate-800 focus:outline-none focus:border-purple-500"
              />
              <button type="button" onClick={addTrigger} className="bg-slate-800 hover:bg-slate-700 text-purple-300 font-bold px-4 py-2.5 rounded-xl text-xs">
                Add Trigger
              </button>
            </div>
            {triggerList.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {triggerList.map((t, i) => (
                  <span key={i} className="px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold border border-purple-500/30 flex items-center gap-1">
                    {t}
                    <button type="button" onClick={() => setTriggerList(p => p.filter((_, idx) => idx !== i))} className="ml-0.5 opacity-60 hover:opacity-100">×</button>
                  </span>
                ))}
              </div>
            )}
          </div>
          <SubmitBtn loading={scriptLoading} label={`Generate Personal Script for ${selectedPatient.name.split(' ')[0]}`} color="purple" />
        </form>

        {preventionScript && (
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-purple-300">🛡 Personalized Coping Script</span>
              <CopyBtn text={`${preventionScript.personalizedScript}\n\nAffirmation: ${preventionScript.copingAffirmation}\n\nEmergency Phrase: ${preventionScript.emergencyEscapePhrase}`} />
            </div>
            <div className="bg-slate-950 p-4 rounded-2xl border border-purple-500/30 text-xs text-slate-200 leading-relaxed whitespace-pre-wrap font-medium">
              {preventionScript.personalizedScript}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <span className="font-bold text-rose-400 block">⚠ Early Warning Signals</span>
                {preventionScript.triggerWarningSignals?.map((w, i) => <p key={i} className="text-slate-300">• {w}</p>)}
              </div>
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <span className="font-bold text-teal-400 block">✅ Safe Healthy Activities</span>
                {preventionScript.safeActivities?.map((a, i) => <p key={i} className="text-slate-300">• {a}</p>)}
              </div>
            </div>
            <ResultBlock title="Personal Affirmation for Patient" value={`"${preventionScript.copingAffirmation}"`} />
            <ResultBlock title="Emergency Escape Phrase (Say Out Loud)" value={preventionScript.emergencyEscapePhrase} />
          </div>
        )}
      </ToolCard>

      {/* ── Tool 6: Family Communication Letter ── */}
      <ToolCard id="letter" icon={Mail} title="Family Communication Letter Generator" color="cyan"
        description="Write a progress update → Gemini drafts a compassionate, professional letter for patient's family members."
        activeId={activeToolId} onToggle={setActiveToolId}>
        <form onSubmit={handleFamilyLetter} className="space-y-3">
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Progress Update for {selectedPatient.name}'s Family</label>
            <textarea
              value={progressUpdate}
              onChange={(e) => setProgressUpdate(e.target.value)}
              placeholder="e.g., Alex has maintained their sobriety streak for 252 days, completed the breathing exercises regularly, and is engaging well with AI coaching sessions..."
              rows={3}
              className="w-full bg-slate-950 text-white text-xs rounded-xl p-3 border border-slate-800 focus:outline-none focus:border-cyan-500"
            />
          </div>
          <SubmitBtn loading={letterLoading} label="Generate Family Communication Letter" color="cyan" />
        </form>

        {familyLetter && (
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-300">📬 {familyLetter.letterSubject}</span>
              <CopyBtn text={`${familyLetter.letterSubject}\n\n${familyLetter.letterBody}`} />
            </div>
            <div className="bg-slate-950 p-5 rounded-2xl border border-cyan-500/30 text-xs text-slate-200 leading-relaxed whitespace-pre-line font-medium">
              {familyLetter.letterBody}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <span className="font-bold text-emerald-400 block">📊 Key Progress Points</span>
                {familyLetter.keyProgressPoints?.map((p, i) => <p key={i} className="text-slate-300">• {p}</p>)}
              </div>
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <span className="font-bold text-amber-400 block">💡 Family Support Guidelines</span>
                {familyLetter.familySupportGuidelines?.map((g, i) => <p key={i} className="text-slate-300">• {g}</p>)}
              </div>
            </div>
            <ResultBlock title="Suggested Next Family Update" value={familyLetter.nextUpdateDate} />
          </div>
        )}
      </ToolCard>
    </div>
  );
};
