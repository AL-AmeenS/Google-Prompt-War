import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShieldAlert, Users, User, ShieldCheck, ArrowRight, Bot, CheckCircle2, Mic, HeartPulse, BookOpen } from 'lucide-react';

export const LandingPage = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Hero Section */}
      <header className="relative pt-20 pb-20 px-6 lg:px-12 max-w-7xl mx-auto text-center space-y-8 overflow-hidden">
        <div className="absolute w-[800px] h-[500px] bg-teal-500/8 rounded-full blur-[160px] pointer-events-none top-0 left-1/2 -translate-x-1/2" />

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 border border-teal-500/30 text-teal-300 text-xs font-semibold shadow-lg">
          <Sparkles className="w-4 h-4 text-teal-400" />
          <span>Google Gemini Multimodal AI Engine Active</span>
        </div>

        <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight text-white max-w-5xl mx-auto leading-tight">
          AI-Powered Recovery &{' '}
          <span className="bg-gradient-to-r from-teal-400 via-emerald-300 to-cyan-400 bg-clip-text text-transparent">
            Relapse Prevention
          </span>
        </h1>

        <p className="text-lg lg:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
          A three-role platform for patients, caregivers, and administrators. Caregivers consult Gemini AI on patient problems and apply solutions directly to patient dashboards.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link
            to="/login"
            className="flex items-center gap-2.5 bg-gradient-to-r from-teal-500 to-emerald-400 text-slate-950 font-bold px-8 py-4 rounded-2xl shadow-xl shadow-teal-500/30 hover:shadow-teal-500/50 transition-all text-sm transform hover:-translate-y-0.5"
          >
            <span>Enter Platform — Select Your Role</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            to="/emergency"
            className="flex items-center gap-2.5 bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white font-bold px-8 py-4 rounded-2xl border border-rose-500/40 transition-all text-sm"
          >
            <ShieldAlert className="w-5 h-5" />
            <span>Zero-Typing Emergency Mode</span>
          </Link>
        </div>
      </header>

      {/* Three Role System */}
      <section className="py-16 px-6 lg:px-12 max-w-7xl mx-auto border-t border-slate-900 space-y-10">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-extrabold text-white">How Each Role Works</h2>
          <p className="text-slate-400 text-sm">Three connected roles, one unified recovery platform</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Patient / User Role */}
          <RoleCard
            icon={User}
            color="teal"
            title="Recovery User (Patient)"
            email="alex@recoveryai.org"
            tagline="Access AI tools and emergency support"
            features={[
              'Hands-free Zero-Typing Emergency Mode',
              'Gemini AI Recovery Coach (text, voice, image)',
              'View Caregiver-Applied AI Action Plans',
              'Recovery Journal & Mood Tracking',
              'Relapse Risk Score Dashboard'
            ]}
            loginTo="/login"
          />

          {/* Caregiver Role */}
          <RoleCard
            icon={Users}
            color="amber"
            title="Caregiver / Family Member"
            email="caregiver@recoveryai.org"
            tagline="Consult AI & apply plans to patients"
            features={[
              'Describe patient problem to Gemini AI',
              'Get clinical action plan from Gemini',
              'Apply action plan directly to patient',
              'View patient risk scores & mood history',
              'Send supportive check-in notifications'
            ]}
            loginTo="/login"
            highlighted
          />

          {/* Admin Role */}
          <RoleCard
            icon={ShieldCheck}
            color="indigo"
            title="System Administrator"
            email="admin@recoveryai.org"
            tagline="Full control over users and activity"
            features={[
              'View all database activity logs',
              'Filter logs by Patient / Caregiver / Admin',
              'Change any user\'s role',
              'System health & Gemini engine status',
              'HIPAA security compliance audit'
            ]}
            loginTo="/login"
          />
        </div>
      </section>

      {/* Workflow Diagram Section */}
      <section className="py-16 px-6 lg:px-12 max-w-5xl mx-auto border-t border-slate-900 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-extrabold text-white">Core Workflow</h2>
          <p className="text-slate-400 text-sm">How Caregiver, Gemini AI, and Patient interact together</p>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-2 justify-center text-sm">
          {[
            { icon: Users, label: 'Caregiver Describes\nPatient Problem', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/30' },
            { arrow: true },
            { icon: Bot, label: 'Gemini AI Generates\nClinical Action Plan', color: 'text-teal-400', bg: 'bg-teal-500/10 border-teal-500/30' },
            { arrow: true },
            { icon: User, label: 'Plan Appears on\nPatient Dashboard', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30' },
            { arrow: true },
            { icon: CheckCircle2, label: 'Patient Completes\nSteps & Reports Back', color: 'text-indigo-400', bg: 'bg-indigo-500/10 border-indigo-500/30' }
          ].map((item, idx) =>
            item.arrow ? (
              <ArrowRight key={idx} className="w-5 h-5 text-slate-600 shrink-0 rotate-0 md:rotate-0" />
            ) : (
              <div key={idx} className={`flex flex-col items-center gap-2.5 p-5 rounded-2xl border ${item.bg} flex-1 text-center`}>
                <item.icon className={`w-8 h-8 ${item.color}`} />
                <span className="text-xs font-bold text-white whitespace-pre-line leading-snug">{item.label}</span>
              </div>
            )
          )}
        </div>
      </section>
    </div>
  );
};

const RoleCard = ({ icon: Icon, color, title, email, tagline, features, loginTo, highlighted }) => {
  const colorMap = {
    teal: { bg: 'bg-teal-500/10', border: highlighted ? 'border-teal-400' : 'border-teal-500/20', text: 'text-teal-400', btn: 'bg-teal-500 text-slate-950' },
    amber: { bg: 'bg-amber-500/10', border: highlighted ? 'border-amber-400' : 'border-amber-500/20', text: 'text-amber-400', btn: 'bg-amber-500 text-slate-950' },
    indigo: { bg: 'bg-indigo-500/10', border: highlighted ? 'border-indigo-400' : 'border-indigo-500/20', text: 'text-indigo-400', btn: 'bg-indigo-500 text-white' }
  };
  const c = colorMap[color];

  return (
    <div className={`bg-slate-900/90 p-6 rounded-3xl border ${c.border} space-y-5 flex flex-col ${highlighted ? 'shadow-2xl shadow-amber-500/10' : ''}`}>
      <div className={`w-12 h-12 rounded-2xl ${c.bg} flex items-center justify-center ${c.text}`}>
        <Icon className="w-6 h-6" />
      </div>

      <div>
        <h3 className="text-xl font-extrabold text-white">{title}</h3>
        <p className={`text-xs font-semibold mt-0.5 ${c.text}`}>{tagline}</p>
        <p className="text-[11px] text-slate-500 mt-1">Login: {email}</p>
      </div>

      <ul className="space-y-2 flex-1">
        {features.map((f, i) => (
          <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
            <CheckCircle2 className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${c.text}`} />
            <span>{f}</span>
          </li>
        ))}
      </ul>

      <Link
        to={loginTo}
        className={`flex items-center justify-center gap-2 w-full font-bold py-3 rounded-xl text-xs transition-all ${c.btn} hover:opacity-90`}
      >
        <span>Login as {title.split(' (')[0]}</span>
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
};
