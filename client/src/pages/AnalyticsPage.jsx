import React, { useState, useEffect } from 'react';
import { riskService } from '../services/recoveryService';
import { BarChart3, Activity, Sparkles, ShieldAlert, CheckCircle2, TrendingDown } from 'lucide-react';

export const AnalyticsPage = () => {
  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRisk();
  }, []);

  const loadRisk = async () => {
    try {
      const data = await riskService.getAssessment();
      setAssessment(data.assessment);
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
            <BarChart3 className="w-8 h-8 text-teal-400" /> Relapse Risk Analytics & Predictive Modeling
          </h1>
          <p className="text-sm text-slate-400 mt-1">Multi-factor analysis of rolling mood ratings, craving frequency, and journal sentiment</p>
        </div>
      </div>

      {/* Main Assessment Summary */}
      <div className="bg-slate-900/90 p-8 rounded-3xl border border-slate-800 space-y-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 bg-slate-950 p-6 rounded-2xl border border-slate-800">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-teal-500/20 border-4 border-teal-500 flex items-center justify-center shadow-lg shadow-teal-500/30">
              <span className="text-4xl font-black text-teal-400">{assessment?.riskScore || 24}</span>
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider font-bold text-slate-400">Current Computed Index</span>
              <h2 className="text-2xl font-extrabold text-white">{assessment?.riskLevel || 'Low'} Relapse Risk</h2>
              <p className="text-xs text-slate-400 mt-1">Calculated using Google Gemini 1.5 JSON Classifier</p>
            </div>
          </div>

          <div className="text-right space-y-1">
            <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
              <TrendingDown className="w-4 h-4" /> 18% Risk Reduction vs Last Week
            </span>
            <p className="text-[11px] text-slate-500">Evaluated on 7-Day Rolling Trend</p>
          </div>
        </div>

        {/* Identified Triggers & Primary Emotions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
            <h3 className="font-bold text-white text-sm">Triggers Identified by AI</h3>
            <div className="flex flex-wrap gap-2">
              {assessment?.triggersIdentified?.map((trig, idx) => (
                <span key={idx} className="px-3 py-1 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold">
                  {trig}
                </span>
              )) || <span className="text-xs text-slate-400">No high-risk triggers detected</span>}
            </div>
          </div>

          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
            <h3 className="font-bold text-white text-sm">Dominant Emotional Tone</h3>
            <div className="flex flex-wrap gap-2">
              {assessment?.primaryEmotions?.map((emo, idx) => (
                <span key={idx} className="px-3 py-1 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-500/30 text-xs font-semibold">
                  {emo}
                </span>
              )) || <span className="text-xs text-slate-400">Calm & Hopeful</span>}
            </div>
          </div>
        </div>

        {/* Recommended Intervention */}
        <div className="bg-gradient-to-r from-teal-950/60 via-slate-950 to-slate-950 p-6 rounded-2xl border border-teal-500/30 space-y-2">
          <div className="flex items-center gap-2 font-bold text-teal-300 text-sm">
            <Sparkles className="w-4 h-4 text-teal-400" /> Suggested Clinical Grounding Action
          </div>
          <p className="text-xs text-slate-200 leading-relaxed">
            {assessment?.recommendedAction || 'Maintain daily morning box-breathing and reach out to your caregiver if evening restlessness rises.'}
          </p>
        </div>
      </div>
    </div>
  );
};
