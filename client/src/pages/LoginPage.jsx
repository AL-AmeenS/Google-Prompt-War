import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sparkles, Mail, Lock, Eye, EyeOff, User, Users, ShieldCheck, ArrowRight } from 'lucide-react';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await login({ email, password });
      if (data?.user?.role === 'admin') navigate('/admin');
      else if (data?.user?.role === 'caregiver') navigate('/caregiver');
      else navigate('/dashboard');
    } catch (err) {
      setError('Invalid email or password. Please try again.');
    }
  };

  const handleQuickSelect = (roleEmail, rolePass) => {
    setEmail(roleEmail);
    setPassword(rolePass);
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-6 bg-slate-950">
      <div className="w-full max-w-md space-y-6">

        {/* Clean Standard Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 mx-auto flex items-center justify-center shadow-lg shadow-teal-500/20">
            <Sparkles className="w-6 h-6 text-slate-950" />
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Sign In</h1>
          <p className="text-xs text-slate-400">Enter your credentials to access RecoveryAI</p>
        </div>

        {/* Simple Standard Login Card */}
        <div className="bg-slate-900/90 p-8 rounded-3xl border border-slate-800 shadow-2xl space-y-5">
          {error && (
            <div className="bg-rose-500/10 text-rose-300 border border-rose-500/30 p-3 rounded-xl text-xs font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-slate-950 text-white text-sm rounded-xl pl-10 pr-4 py-3 border border-slate-800 focus:outline-none focus:border-teal-500 transition-colors"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">Password</label>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950 text-white text-sm rounded-xl pl-10 pr-10 py-3 border border-slate-800 focus:outline-none focus:border-teal-500 transition-colors"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-3.5 text-slate-500 hover:text-slate-300"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 font-bold py-3.5 rounded-xl shadow-lg shadow-teal-500/20 transition-all text-sm disabled:opacity-60 flex items-center justify-center gap-2"
            >
              <span>{loading ? 'Signing In...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Fill Options */}
          <div className="pt-2 border-t border-slate-800/80 space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block text-center">Demo Quick Fill</span>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => handleQuickSelect('alex@recoveryai.org', 'password123')}
                className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-teal-500/20 text-teal-300 border border-slate-800 text-[11px] font-semibold transition-all flex items-center gap-1"
              >
                <User className="w-3 h-3" /> Patient
              </button>
              <button
                type="button"
                onClick={() => handleQuickSelect('caregiver@recoveryai.org', 'password123')}
                className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-amber-500/20 text-amber-300 border border-slate-800 text-[11px] font-semibold transition-all flex items-center gap-1"
              >
                <Users className="w-3 h-3" /> Caregiver
              </button>
              <button
                type="button"
                onClick={() => handleQuickSelect('admin@recoveryai.org', 'password123')}
                className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-indigo-500/20 text-indigo-300 border border-slate-800 text-[11px] font-semibold transition-all flex items-center gap-1"
              >
                <ShieldCheck className="w-3 h-3" /> Admin
              </button>
            </div>
          </div>

          <p className="text-center text-xs text-slate-400 pt-1">
            Don't have an account?{' '}
            <Link to="/register" className="text-teal-400 font-bold hover:underline">
              Create an Account
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};
