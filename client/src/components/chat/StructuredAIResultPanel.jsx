import React from 'react';
import { Sparkles, AlertTriangle, ShieldAlert, CheckCircle2, Info, ArrowRight, BookOpen, Clock, HeartHandshake } from 'lucide-react';

export const StructuredAIResultPanel = ({ assessment }) => {
  if (!assessment) return null;

  const {
    aiAssessment,
    possibleCauses = [],
    severityLevel = 'Low',
    suggestedSelfCare = [],
    generalPrecautions = [],
    recommendedNextSteps = [],
    educationalResources = [],
    caregiverAttentionRecommended = false,
    timestamp
  } = assessment;

  const getSeverityStyle = (level) => {
    switch (level?.toLowerCase()) {
      case 'high':
        return { bg: 'bg-rose-500/20', text: 'text-rose-400', border: 'border-rose-500/40', label: 'High Severity' };
      case 'medium':
        return { bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/40', label: 'Medium Severity' };
      default:
        return { bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/40', label: 'Low Severity' };
    }
  };

  const sevStyle = getSeverityStyle(severityLevel);

  return (
    <div className="bg-slate-950 p-6 rounded-3xl border border-teal-500/30 space-y-6 shadow-2xl text-slate-100">
      {/* Header Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-teal-500/20 text-teal-400 border border-teal-500/30">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-white text-base">Gemini AI Clinical Assessment Result</h3>
            <p className="text-[11px] text-slate-400">Structured health analysis & non-diagnostic self-care guide</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border ${sevStyle.bg} ${sevStyle.text} ${sevStyle.border}`}>
            {sevStyle.label}
          </span>
          {timestamp && (
            <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
              <Clock className="w-3 h-3" /> {new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
        </div>
      </div>

      {/* AI Assessment Main Box */}
      <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-1">
        <span className="text-[10px] uppercase font-bold text-teal-400 tracking-wider">AI Assessment Summary</span>
        <p className="text-xs text-slate-200 leading-relaxed">{aiAssessment}</p>
      </div>

      {/* Grid: Possible Causes & Precautions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {/* Possible Causes (Educational) */}
        <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 space-y-2">
          <span className="font-bold text-amber-300 flex items-center gap-1.5 text-xs">
            <Info className="w-4 h-4 text-amber-400" /> Educational Possible Causes (Not a Diagnosis)
          </span>
          <ul className="space-y-1.5 pl-1">
            {possibleCauses.map((cause, idx) => (
              <li key={idx} className="flex items-start gap-2 text-slate-300 text-[11px]">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                <span>{cause}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* General Precautions */}
        <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 space-y-2">
          <span className="font-bold text-rose-300 flex items-center gap-1.5 text-xs">
            <AlertTriangle className="w-4 h-4 text-rose-400" /> General Safety Precautions
          </span>
          <ul className="space-y-1.5 pl-1">
            {generalPrecautions.map((prec, idx) => (
              <li key={idx} className="flex items-start gap-2 text-slate-300 text-[11px]">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-1.5 shrink-0" />
                <span>{prec}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Suggested Self-Care Actions */}
      <div className="space-y-2">
        <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Suggested Actionable Self-Care
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {suggestedSelfCare.map((step, idx) => (
            <div key={idx} className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-xs text-slate-200 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-[10px] flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <span className="text-[11px] leading-tight">{step}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recommended Next Steps & Educational Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-1">
        <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 space-y-2">
          <span className="font-bold text-teal-300 flex items-center gap-1.5">
            <ArrowRight className="w-4 h-4 text-teal-400" /> Recommended Next Steps
          </span>
          <ul className="space-y-1">
            {recommendedNextSteps.map((step, idx) => (
              <li key={idx} className="text-slate-300 text-[11px]">
                • {step}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 space-y-2">
          <span className="font-bold text-teal-300 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-teal-400" /> Educational Articles
          </span>
          <ul className="space-y-1">
            {educationalResources.map((res, idx) => (
              <li key={idx} className="text-teal-300 text-[11px] underline cursor-pointer hover:text-white">
                📖 {res}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Caregiver Recommended Flag */}
      {caregiverAttentionRecommended && (
        <div className="bg-rose-500/15 border border-rose-500/40 p-4 rounded-2xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-6 h-6 text-rose-400 shrink-0" />
            <div>
              <h4 className="font-bold text-white text-xs">Caregiver Attention Recommended</h4>
              <p className="text-[11px] text-rose-200">Symptom severity warrants updating your assigned caregiver.</p>
            </div>
          </div>
          <button className="bg-rose-600 hover:bg-rose-500 text-white font-bold px-4 py-2 rounded-xl text-xs shrink-0">
            Alert Caregiver
          </button>
        </div>
      )}
    </div>
  );
};
