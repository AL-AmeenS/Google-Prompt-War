import React, { useState } from 'react';
import { Phone, Mail, Award, Clock, MessageSquare, User, ShieldCheck, CheckCircle2, Sparkles, X } from 'lucide-react';

export const AssignedCaregiverCard = ({ caregiver, onOpenChat }) => {
  const [showProfileModal, setShowProfileModal] = useState(false);

  if (!caregiver) return null;

  return (
    <div className="bg-slate-900/90 p-6 rounded-3xl border border-amber-500/30 shadow-2xl space-y-5 relative overflow-hidden">
      {/* Decorative Glow */}
      <div className="absolute w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none -top-10 -right-10" />

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        {/* Caregiver Main Info */}
        <div className="flex items-start md:items-center gap-4">
          <div className="relative">
            <img
              src={caregiver.avatar || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=250'}
              alt={caregiver.name}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-400 shadow-md shrink-0"
            />
            <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-slate-900" title="Online Status" />
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-extrabold uppercase tracking-wider border border-amber-500/30 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-amber-400" /> Assigned Caregiver
              </span>
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                {caregiver.availabilityStatus || 'Available Now'}
              </span>
            </div>

            <h3 className="text-xl font-extrabold text-white">{caregiver.name}</h3>

            <div className="text-xs text-slate-300 space-y-0.5">
              <p className="font-semibold text-teal-300 flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                {caregiver.qualification || 'M.Sc. Clinical Psychology, Certified SUD Specialist'}
              </p>
              <p className="text-slate-400">{caregiver.specialization || 'Addiction Recovery & Trauma-Informed CBT'}</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-800">
          <button
            onClick={() => setShowProfileModal(true)}
            className="flex-1 md:flex-initial px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all"
          >
            View Profile
          </button>

          <button
            onClick={() => onOpenChat && onOpenChat(caregiver)}
            className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 text-xs font-bold shadow-lg shadow-amber-500/20 transition-all"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Chat</span>
          </button>

          <a
            href={`tel:${caregiver.phone || '+15552345678'}`}
            className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-emerald-600 hover:text-white text-emerald-400 text-xs font-bold border border-emerald-500/30 transition-all"
          >
            <Phone className="w-4 h-4" />
            <span>Call</span>
          </a>
        </div>
      </div>

      {/* Profile Details Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 p-6 rounded-3xl border border-amber-500/40 max-w-md w-full space-y-6 relative shadow-2xl">
            <button
              onClick={() => setShowProfileModal(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4 border-b border-slate-800 pb-4">
              <img
                src={caregiver.avatar}
                alt={caregiver.name}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-400"
              />
              <div>
                <h3 className="font-bold text-white text-lg">{caregiver.name}</h3>
                <p className="text-xs text-amber-300 font-semibold">{caregiver.qualification}</p>
                <span className="text-[11px] text-emerald-400 font-semibold">{caregiver.availabilityStatus}</span>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                <span className="text-slate-500 uppercase font-bold text-[10px]">Specialization</span>
                <p className="text-slate-200 font-semibold">{caregiver.specialization}</p>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                <span className="text-slate-500 uppercase font-bold text-[10px]">Clinical Experience</span>
                <p className="text-slate-200 font-semibold">{caregiver.experience || '8+ Years Clinical Practice'}</p>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                <span className="text-slate-500 uppercase font-bold text-[10px]">Contact Phone</span>
                <p className="text-teal-400 font-bold">{caregiver.phone || '+1 (555) 234-5678'}</p>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                <span className="text-slate-500 uppercase font-bold text-[10px]">Email Address</span>
                <p className="text-slate-200">{caregiver.email}</p>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                <span className="text-slate-500 uppercase font-bold text-[10px]">Last Active</span>
                <p className="text-slate-400">{caregiver.lastActiveTime || 'Active 2 mins ago'}</p>
              </div>
            </div>

            <button
              onClick={() => {
                setShowProfileModal(false);
                onOpenChat && onOpenChat(caregiver);
              }}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Start Real-Time Chat with {caregiver.name.split(' ')[0]}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
