import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useEmergency } from '../../context/EmergencyContext';
import { ShieldAlert, Sparkles, User, HeartPulse, BookOpen, MessageSquare, BookMarked, BarChart2, Shield, LogIn, LogOut } from 'lucide-react';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const { activateEmergency } = useEmergency();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <nav className="sticky top-0 z-40 bg-slate-900/85 backdrop-blur-md border-b border-slate-800 px-4 lg:px-8 py-3 flex items-center justify-between">
      {/* Brand Logo */}
      <Link to="/" className="flex items-center gap-2 group shrink-0">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-teal-500/20 group-hover:scale-105 transition-transform">
          <Sparkles className="w-5 h-5 text-slate-950" />
        </div>
        <span className="font-extrabold text-lg tracking-tight text-white hidden sm:block">
          Recovery<span className="text-teal-400">AI</span>
        </span>
      </Link>

      {/* Center Nav Links — conditional on role */}
      <div className="hidden md:flex items-center gap-1 bg-slate-950/50 p-1 rounded-xl border border-slate-800/80">
        {(!user || user.role === 'user') && (
          <>
            <NavLink to="/dashboard" label="Dashboard" icon={HeartPulse} current={location.pathname} />
            <NavLink to="/chat" label="AI Coach" icon={MessageSquare} current={location.pathname} />
            <NavLink to="/journal" label="Journal" icon={BookMarked} current={location.pathname} />
            <NavLink to="/education" label="Learn" icon={BookOpen} current={location.pathname} />
            <NavLink to="/analytics" label="Risk" icon={BarChart2} current={location.pathname} />
          </>
        )}
        {user?.role === 'caregiver' && (
          <>
            <NavLink to="/caregiver" label="AI Consultation" icon={Shield} current={location.pathname} />
            <NavLink to="/analytics" label="Risk Analytics" icon={BarChart2} current={location.pathname} />
          </>
        )}
        {user?.role === 'admin' && (
          <>
            <NavLink to="/admin" label="Admin Panel" icon={Shield} current={location.pathname} />
          </>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Emergency button — only for patients */}
        {(!user || user.role === 'user') && (
          <button
            onClick={() => activateEmergency('button_click')}
            className="flex items-center gap-1.5 bg-gradient-to-r from-rose-600 to-red-500 hover:from-rose-500 hover:to-red-400 text-white font-bold px-3 py-2 rounded-xl shadow-lg shadow-rose-600/30 transition-all text-xs animate-pulse-glow"
          >
            <ShieldAlert className="w-4 h-4" />
            <span className="hidden sm:inline">EMERGENCY</span>
          </button>
        )}

        {/* Role Badge */}
        {user && (
          <span className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${
            user.role === 'admin' ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30' :
            user.role === 'caregiver' ? 'bg-amber-500/15 text-amber-300 border-amber-500/30' :
            'bg-teal-500/15 text-teal-300 border-teal-500/30'
          }`}>
            <User className="w-3 h-3" />
            <span className="capitalize">{user.role}</span>
          </span>
        )}

        {/* User Avatar & Name */}
        {user && (
          <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
            <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full border border-teal-500/50 object-cover" />
            <span className="hidden lg:block text-xs font-semibold text-slate-200 max-w-[100px] truncate">{user.name}</span>
          </div>
        )}

        {/* Auth Buttons */}
        {user ? (
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold px-3 py-2 rounded-xl border border-slate-700 transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        ) : (
          <Link
            to="/login"
            className="flex items-center gap-1.5 bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold px-3 py-2 rounded-xl transition-all"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Login</span>
          </Link>
        )}
      </div>
    </nav>
  );
};

const NavLink = ({ to, label, icon: Icon, current }) => {
  const isActive = current === to || current.startsWith(to);
  return (
    <Link
      to={to}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
        isActive
          ? 'bg-teal-500/15 text-teal-400 border border-teal-500/30 shadow-sm'
          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
      }`}
    >
      <Icon className="w-3.5 h-3.5" />
      <span>{label}</span>
    </Link>
  );
};
