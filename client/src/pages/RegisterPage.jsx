import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sparkles, Mail, Lock, User, Users, ShieldCheck } from 'lucide-react';

export const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
    primaryAddictionType: 'General Recovery Support'
  });
  const [error, setError] = useState('');
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await register(formData);
      // Route to the correct dashboard based on role
      if (data?.user?.role === 'admin') navigate('/admin');
      else if (data?.user?.role === 'caregiver') navigate('/caregiver');
      else navigate('/dashboard');
    } catch (err) {
      setError('Registration failed. Please try again.');
    }
  };

  const roleOptions = [
    { value: 'user', label: 'Recovery User (Patient)', desc: 'Access AI Coach, Emergency Mode, Journal', icon: User, color: 'teal' },
    { value: 'caregiver', label: 'Caregiver / Family Member', desc: 'Monitor patient & consult AI on problems', icon: Users, color: 'amber' },
    { value: 'admin', label: 'System Administrator', desc: 'Full control over all users and activity logs', icon: ShieldCheck, color: 'indigo' }
  ];

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-6 bg-slate-950">
      <div className="w-full max-w-lg space-y-6">

        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 mx-auto flex items-center justify-center shadow-xl shadow-teal-500/25">
            <Sparkles className="w-8 h-8 text-slate-950" />
          </div>
          <h1 className="text-3xl font-extrabold text-white">Create Your Account</h1>
          <p className="text-sm text-slate-400">Join RecoveryAI. Select your role to unlock the right tools for you.</p>
        </div>

        <div className="bg-slate-900/80 p-6 rounded-3xl border border-slate-800 space-y-5">
          {error && (
            <div className="bg-rose-500/10 text-rose-300 border border-rose-500/30 p-3 rounded-xl text-xs font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Your Full Name"
                  className="w-full bg-slate-950 text-white text-sm rounded-xl pl-10 pr-4 py-3 border border-slate-800 focus:outline-none focus:border-teal-500 transition-colors"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="your@email.com"
                  className="w-full bg-slate-950 text-white text-sm rounded-xl pl-10 pr-4 py-3 border border-slate-800 focus:outline-none focus:border-teal-500 transition-colors"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Minimum 8 characters"
                  className="w-full bg-slate-950 text-white text-sm rounded-xl pl-10 pr-4 py-3 border border-slate-800 focus:outline-none focus:border-teal-500 transition-colors"
                  required
                />
              </div>
            </div>

            {/* Role Selection Cards */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 block">Select Your Role</label>
              <div className="grid grid-cols-1 gap-2">
                {roleOptions.map((opt) => {
                  const Icon = opt.icon;
                  const isSelected = formData.role === opt.value;
                  const colorMap = {
                    teal: isSelected ? 'border-teal-500/60 bg-teal-500/15 text-teal-300' : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700',
                    amber: isSelected ? 'border-amber-500/60 bg-amber-500/15 text-amber-300' : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700',
                    indigo: isSelected ? 'border-indigo-500/60 bg-indigo-500/15 text-indigo-300' : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                  };
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, role: opt.value })}
                      className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl border transition-all text-left ${colorMap[opt.color]}`}
                    >
                      <Icon className="w-5 h-5 shrink-0" />
                      <div>
                        <span className="block font-bold text-xs">{opt.label}</span>
                        <span className="block text-[11px] opacity-70">{opt.desc}</span>
                      </div>
                      {isSelected && <div className="ml-auto w-2 h-2 rounded-full bg-current" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 font-bold py-3.5 rounded-xl shadow-lg shadow-teal-500/25 transition-all text-sm disabled:opacity-60"
            >
              {loading ? 'Creating Account...' : 'Register & Enter Platform'}
            </button>
          </form>

          <p className="text-center text-xs text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="text-teal-400 font-bold hover:underline">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
};
