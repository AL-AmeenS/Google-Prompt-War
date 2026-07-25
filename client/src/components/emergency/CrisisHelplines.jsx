import React from 'react';
import { PhoneCall, MessageCircle, ShieldCheck, MapPin, Hospital, ExternalLink } from 'lucide-react';

export const CrisisHelplines = ({ helplines = [] }) => {
  return (
    <div className="bg-slate-900/80 p-6 rounded-3xl border border-slate-800 space-y-4">
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-5 h-5 text-rose-400" />
        <h3 className="text-lg font-bold text-white">24/7 Verified Crisis Support Lines</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {helplines.map((line, idx) => (
          <div key={idx} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-3 hover:border-rose-500/40 transition-all">
            <div>
              <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">{line.available}</span>
              <h4 className="font-bold text-white text-base mt-0.5">{line.name}</h4>
              <p className="text-xs text-slate-400 mt-1">{line.textSupport}</p>
            </div>
            <a
              href={`tel:${line.phone}`}
              className="flex items-center justify-center gap-2 bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white font-bold py-2.5 rounded-xl border border-rose-500/40 transition-all text-sm"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Call {line.phone}</span>
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};

export const NearbyHospitals = ({ hospitals = [] }) => {
  return (
    <div className="bg-slate-900/80 p-6 rounded-3xl border border-slate-800 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Hospital className="w-5 h-5 text-teal-400" />
          <h3 className="text-lg font-bold text-white">Nearby Emergency & Behavioral Facilities</h3>
        </div>
        <span className="text-xs text-slate-400 flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-teal-400" /> Geolocated
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {hospitals.map((hospital, idx) => (
          <div key={idx} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-start justify-between">
            <div className="space-y-1">
              <h4 className="font-bold text-slate-100 text-sm">{hospital.name}</h4>
              <p className="text-xs text-slate-400">{hospital.address}</p>
              <p className="text-xs text-teal-400 font-semibold">{hospital.distance} away</p>
            </div>
            <a
              href={`tel:${hospital.phone}`}
              className="p-2.5 bg-slate-800 hover:bg-teal-500 hover:text-slate-950 text-slate-300 rounded-xl transition-all"
            >
              <PhoneCall className="w-4 h-4" />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};
