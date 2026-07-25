import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Activity, TrendingUp } from 'lucide-react';

export const MoodTrackerChart = ({ data = [] }) => {
  const chartData = data.length > 0 ? data.map(d => ({
    date: new Date(d.recordedAt).toLocaleDateString('en-US', { weekday: 'short' }),
    Mood: d.moodRating,
    Craving: d.cravingLevel,
    Stress: d.stressLevel
  })) : [
    { date: 'Mon', Mood: 8, Craving: 2, Stress: 3 },
    { date: 'Tue', Mood: 7, Craving: 3, Stress: 4 },
    { date: 'Wed', Mood: 6, Craving: 5, Stress: 6 },
    { date: 'Thu', Mood: 5, Craving: 6, Stress: 7 },
    { date: 'Fri', Mood: 8, Craving: 2, Stress: 3 },
    { date: 'Sat', Mood: 9, Craving: 1, Stress: 2 },
    { date: 'Sun', Mood: 8, Craving: 2, Stress: 3 }
  ];

  return (
    <div className="bg-slate-900/90 p-6 rounded-3xl border border-slate-800 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-teal-400" />
          <h3 className="text-lg font-bold text-white">Mood vs Craving Trends (7 Days)</h3>
        </div>
        <div className="flex items-center gap-4 text-xs font-semibold">
          <span className="flex items-center gap-1.5 text-teal-400">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-400 inline-block"></span> Mood (1-10)
          </span>
          <span className="flex items-center gap-1.5 text-rose-400">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400 inline-block"></span> Craving Level
          </span>
        </div>
      </div>

      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="cravingGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="date" stroke="#64748b" tick={{ fontSize: 12 }} />
            <YAxis domain={[0, 10]} stroke="#64748b" tick={{ fontSize: 12 }} />
            <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }} />
            <Area type="monotone" dataKey="Mood" stroke="#14b8a6" strokeWidth={3} fillOpacity={1} fill="url(#moodGrad)" />
            <Area type="monotone" dataKey="Craving" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#cravingGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const RiskScoreWidget = ({ assessment }) => {
  const score = assessment?.riskScore || 24;
  const level = assessment?.riskLevel || 'Low';
  const recommendation = assessment?.recommendedAction || 'Continue your morning breathwork routine.';

  const getColor = (s) => {
    if (s > 70) return { text: 'text-rose-400', bg: 'bg-rose-500/20', border: 'border-rose-500/40' };
    if (s > 40) return { text: 'text-amber-400', bg: 'bg-amber-500/20', border: 'border-amber-500/40' };
    return { text: 'text-emerald-400', bg: 'bg-emerald-500/20', border: 'border-emerald-500/40' };
  };

  const colors = getColor(score);

  return (
    <div className="bg-slate-900/90 p-6 rounded-3xl border border-slate-800 space-y-4 flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Gemini Relapse Risk Gauge</span>
        <span className={`px-2.5 py-1 rounded-lg text-xs font-extrabold ${colors.bg} ${colors.text} ${colors.border} border`}>
          {level} Risk
        </span>
      </div>

      <div className="flex items-center gap-6 my-2">
        <div className={`w-20 h-20 rounded-full flex items-center justify-center border-4 ${colors.border} ${colors.bg} shadow-lg`}>
          <span className={`text-3xl font-black ${colors.text}`}>{score}</span>
        </div>
        <div className="flex-1 space-y-1">
          <h4 className="font-bold text-white text-sm">Gemini AI Assessment</h4>
          <p className="text-xs text-slate-300 leading-relaxed">{recommendation}</p>
        </div>
      </div>
    </div>
  );
};
