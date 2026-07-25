import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, MessageSquare, ShieldAlert, BookMarked,
  BookOpen, Users, BarChart3, Settings, ShieldCheck, Sparkles,
  Bot, Activity
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = () => {
  const { user } = useAuth();
  const location = useLocation();

  // Hide left navigation bar before login or on public pages (Landing, Login, Register)
  if (!user || ['/', '/login', '/register'].includes(location.pathname)) {
    return null;
  }

  const userLinks = [
    { to: '/dashboard', label: 'Recovery Dashboard', icon: LayoutDashboard },
    { to: '/chat', label: 'AI Recovery Coach', icon: MessageSquare, badge: 'Gemini' },
    { to: '/emergency', label: 'Emergency Mode', icon: ShieldAlert, highlight: true },
    { to: '/journal', label: 'Recovery Journal', icon: BookMarked },
    { to: '/education', label: 'Educational Center', icon: BookOpen },
    { to: '/analytics', label: 'Risk Analytics', icon: BarChart3 },
    { to: '/profile', label: 'Profile & Settings', icon: Settings }
  ];

  const caregiverLinks = [
    { to: '/caregiver', label: 'AI Consultation Hub', icon: Bot, badge: 'Gemini' },
    { to: '/analytics', label: 'Patient Risk Score', icon: Activity }
  ];

  const adminLinks = [
    { to: '/admin', label: 'Admin Control Panel', icon: ShieldCheck, badge: 'Admin' }
  ];

  const getLinks = () => {
    if (user?.role === 'caregiver') return caregiverLinks;
    if (user?.role === 'admin') return adminLinks;
    return userLinks;
  };

  return (
    <aside className="w-64 bg-slate-900/90 border-r border-slate-800 p-4 flex flex-col justify-between hidden md:flex min-h-[calc(100vh-61px)]">
      <div className="space-y-5">
        {/* Role Header */}
        <div className={`p-3 rounded-xl border flex items-center gap-2.5 ${
          user?.role === 'admin' ? 'bg-indigo-500/10 border-indigo-500/20' :
          user?.role === 'caregiver' ? 'bg-amber-500/10 border-amber-500/20' :
          'bg-teal-500/10 border-teal-500/20'
        }`}>
          <Sparkles className={`w-5 h-5 ${
            user?.role === 'admin' ? 'text-indigo-400' :
            user?.role === 'caregiver' ? 'text-amber-400' : 'text-teal-400'
          }`} />
          <div>
            <p className={`text-xs font-bold capitalize ${
              user?.role === 'admin' ? 'text-indigo-300' :
              user?.role === 'caregiver' ? 'text-amber-300' : 'text-teal-300'
            }`}>{user?.role || 'User'} Portal</p>
            <p className="text-[10px] text-slate-400">Powered by Gemini AI</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1">
          {getLinks().map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  link.highlight
                    ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20'
                    : isActive
                    ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`
              }
            >
              <div className="flex items-center gap-3">
                <link.icon className="w-4 h-4" />
                <span>{link.label}</span>
              </div>
              {link.badge && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-teal-500/20 text-teal-300 border border-teal-500/30">
                  {link.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Footer — Crisis Line for patients only */}
      {user?.role === 'user' && (
        <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-[11px] text-slate-500 space-y-1">
          <p className="font-semibold text-slate-400">Emergency Crisis Line</p>
          <p className="text-teal-400 font-bold">Call/Text 988 (24/7 Free)</p>
          <p className="text-[10px]">Zero typing required in Crisis Mode.</p>
        </div>
      )}
    </aside>
  );
};
