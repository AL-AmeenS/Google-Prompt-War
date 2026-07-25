import React from 'react';
import { Flame, Trophy, Calendar, Award } from 'lucide-react';

export const StreakCard = ({ streakDays = 252, sobrietyStartDate = '2025-11-15' }) => {
  return (
    <div className="bg-gradient-to-br from-amber-500/10 via-slate-900 to-slate-900 p-6 rounded-3xl border border-amber-500/30 relative overflow-hidden flex items-center justify-between shadow-xl">
      <div className="space-y-2 z-10">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
            <Flame className="w-5 h-5 animate-pulse" />
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Continuous Sobriety</span>
        </div>
        <div className="flex items-baseline gap-2">
          <h2 className="text-5xl font-black text-white tracking-tight">{streakDays}</h2>
          <span className="text-lg font-bold text-amber-300">Days Strong</span>
        </div>
        <p className="text-xs text-slate-400 flex items-center gap-1.5 pt-1">
          <Calendar className="w-3.5 h-3.5 text-slate-500" />
          <span>Milestone started on {sobrietyStartDate}</span>
        </p>
      </div>

      <div className="hidden sm:flex flex-col items-center justify-center p-4 bg-amber-500/10 rounded-2xl border border-amber-500/20">
        <Trophy className="w-10 h-10 text-amber-400 mb-1" />
        <span className="text-[11px] font-bold text-amber-300">Quarter-Year Achievement</span>
      </div>
    </div>
  );
};
